// Package memo demonstrates Go request coalescing for a small, fixed key space.
package memo

import (
	"errors"
	"sync"
)

var (
	ErrBusy        = errors.New("no load slot available")
	ErrInterrupted = errors.New("loader exited without returning")
)

type call struct {
	done  sync.WaitGroup
	value int64
	err   error
}

// Memo retains successful results for its lifetime. Share the pointer returned by New.
type Memo struct {
	mu      sync.Mutex
	values  map[int64]int64
	pending map[int64]*call
	limit   int
	load    func(int64) (int64, error)
}

// New allows up to limit concurrent loads. The loader must be safe to run
// for different keys at once and must never wait on its own pending call.
func New(limit int, load func(int64) (int64, error)) *Memo {
	return &Memo{
		values:  make(map[int64]int64),
		pending: make(map[int64]*call),
		limit:   limit,
		load:    load,
	}
}

// Get returns a saved value, joins an existing call, or tries to start a load.
// Only a new load can be refused with ErrBusy.
func (m *Memo) Get(key int64) (int64, error) {
	m.mu.Lock()
	if value, ok := m.values[key]; ok {
		m.mu.Unlock()
		return value, nil
	}
	if c := m.pending[key]; c != nil {
		m.mu.Unlock()
		c.done.Wait()
		return c.value, c.err
	}
	if len(m.pending) >= m.limit {
		m.mu.Unlock()
		return 0, ErrBusy
	}

	c := &call{err: ErrInterrupted}
	c.done.Add(1)
	m.pending[key] = c
	m.mu.Unlock()

	// A panic skips the assignment. Waiters then get ErrInterrupted
	// while the original panic continues in the loading goroutine.
	defer m.finish(key, c)
	c.value, c.err = m.load(key)
	return c.value, c.err
}

func (m *Memo) finish(key int64, c *call) {
	m.mu.Lock()
	if c.err == nil {
		m.values[key] = c.value
	}
	delete(m.pending, key)
	c.done.Done()
	m.mu.Unlock()
}
