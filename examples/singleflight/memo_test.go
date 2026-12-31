package memo

import (
	"errors"
	"sync/atomic"
	"testing"
	"testing/synctest"
)

func TestZeroIsACachedValue(t *testing.T) {
	loads := 0
	m := New(2, func(key int64) (int64, error) {
		loads++
		return key - 7, nil
	})
	for _, tc := range []struct{ key, want int64 }{{7, 0}, {8, 1}, {7, 0}, {8, 1}} {
		if value, err := m.Get(tc.key); value != tc.want || err != nil {
			t.Fatalf("Get(%d) = (%d, %v), want (%d, nil)", tc.key, value, err, tc.want)
		}
	}
	if loads != 2 {
		t.Fatalf("loaded %d times, want once per key", loads)
	}
}

func TestLimitCountsOnlyNewLoads(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		release := make(chan struct{})
		m := New(1, func(key int64) (int64, error) {
			if key == 7 {
				<-release
			}
			return key * 10, nil
		})
		check := func(key, want int64) {
			if value, err := m.Get(key); value != want || err != nil {
				t.Errorf("Get(%d) = (%d, %v), want (%d, nil)", key, value, err, want)
			}
		}
		check(9, 90) // Warm one key before using the only slot.
		go check(7, 70)
		go check(7, 70)
		synctest.Wait()
		check(9, 90)
		if _, err := m.Get(8); err != ErrBusy {
			t.Errorf("new key at capacity got %v, want ErrBusy", err)
		}
		close(release)
		synctest.Wait()
		check(8, 80)
	})
}

func TestTenCallersShareOneLoad(t *testing.T) {
	unavailable := errors.New("temporarily unavailable")
	for _, tc := range []struct {
		name string
		err  error
	}{
		{"success", nil},
		{"failure", unavailable},
	} {
		t.Run(tc.name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				var loads atomic.Int32
				release := make(chan struct{})
				m := New(2, func(key int64) (int64, error) {
					if key == 8 {
						return 80, nil
					}
					attempt := loads.Add(1)
					<-release
					if attempt == 1 && tc.err != nil {
						return 0, tc.err
					}
					return 70, nil
				})

				for range 10 {
					go func() {
						value, err := m.Get(7)
						if err != tc.err || (err == nil && value != 70) {
							t.Errorf("first wave got (%d, %v), want error %v", value, err, tc.err)
						}
					}()
				}
				synctest.Wait() // All ten callers have reached a blocking point.
				if got := loads.Load(); got != 1 {
					t.Errorf("started %d loads for key 7, want 1", got)
				}
				if value, err := m.Get(8); value != 80 || err != nil {
					t.Errorf("independent key got (%d, %v), want (80, nil)", value, err)
				}
				close(release)
				synctest.Wait()

				if value, err := m.Get(7); value != 70 || err != nil {
					t.Fatalf("later call got (%d, %v), want (70, nil)", value, err)
				}
				want := int32(1)
				if tc.err != nil {
					want = 2 // A failed flight must allow a fresh attempt.
				}
				if got := loads.Load(); got != want {
					t.Errorf("total loads = %d, want %d", got, want)
				}
			})
		})
	}
}

func TestPanicReleasesWaiterAndAllowsRetry(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		release := make(chan struct{})
		var loads atomic.Int32
		m := New(1, func(key int64) (int64, error) {
			if loads.Add(1) == 1 {
				<-release
				panic("broken loader")
			}
			return 70, nil
		})
		go func() {
			defer func() {
				if got := recover(); got != "broken loader" {
					t.Errorf("leader recovered %v, want original panic", got)
				}
			}()
			m.Get(7)
		}()
		synctest.Wait()
		waiter := make(chan error, 1)
		go func() {
			_, err := m.Get(7)
			waiter <- err
		}()
		synctest.Wait()
		close(release)
		synctest.Wait()
		select {
		case err := <-waiter:
			if err != ErrInterrupted {
				t.Errorf("waiter got %v, want ErrInterrupted", err)
			}
		default:
			t.Fatal("waiter still blocked after panic")
		}
		if value, err := m.Get(7); value != 70 || err != nil {
			t.Fatalf("retry got (%d, %v), want (70, nil)", value, err)
		}
	})
}
