(function () {
  'use strict';

  const demo = document.querySelector('[data-slotledger-demo]');
  if (!demo) return;

  const form = demo.querySelector('[data-slotledger-form]');
  const times = demo.querySelector('[data-slotledger-times]');
  const holdButton = demo.querySelector('[data-slotledger-hold]');
  const resetButton = demo.querySelector('[data-slotledger-reset]');
  const events = [...demo.querySelectorAll('[data-payment-event]')];
  const bookingState = demo.querySelector('[data-booking-state]');
  const bookingDetail = demo.querySelector('[data-booking-detail]');
  const staffRow = demo.querySelector('[data-demo-booking]');
  const staffTime = demo.querySelector('[data-studio-time]');
  const staffStatus = demo.querySelector('[data-studio-status]');
  const staffNext = demo.querySelector('[data-studio-next]');
  const emptyQueue = demo.querySelector('[data-empty-queue]');

  const states = {
    choose: ['Choose a time', 'See the full price before starting checkout.', '', ''],
    held: ['Time held for checkout', 'Complete payment while your hold is active.', 'Pending', 'Wait for the payment result.'],
    pending: ['Awaiting payment verification', 'Check back here for the verified result.', 'Pending', 'Check the provider status before contacting the parent.'],
    verified: ['Booking confirmed', 'Your piano trial is booked. Reference SL-001.', 'Confirmed', 'Prepare for the lesson.'],
    expired: ['Time released', 'Choose another time if you haven’t paid.', 'Expired', 'Review any payment that arrives now.'],
    late: ['Payment needs review', 'The school will check your payment. Your lesson is awaiting review.', 'Review payment', 'Check the provider reference and arrange a refund or another time.']
  };

  let state = 'choose';
  function show(next) {
    state = next;
    const result = states[next];
    bookingState.textContent = result[0];
    bookingDetail.textContent = result[1];
    staffStatus.textContent = result[2];
    staffNext.textContent = result[3];
    demo.dataset.paymentState = next;
    staffRow.hidden = next === 'choose';
    emptyQueue.hidden = next !== 'choose';
    times.disabled = next !== 'choose';
    holdButton.disabled = next !== 'choose' || !form.elements['demo-slot'].value;
    resetButton.disabled = next === 'choose';
    for (const button of events) {
      const event = button.dataset.paymentEvent;
      button.disabled = !(
        next === 'held' ||
        (next === 'pending' && event !== 'pending') ||
        (next === 'expired' && event === 'late')
      );
    }
  }

  form.addEventListener('change', () => {
    holdButton.disabled = state !== 'choose' || !form.elements['demo-slot'].value;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const slot = form.elements['demo-slot'].value;
    if (state !== 'choose' || !slot) return;
    staffTime.textContent = `${slot} IST`;
    show('held');
    events[0].focus();
  });

  for (const button of events) {
    button.addEventListener('click', () => {
      if (button.disabled) return;
      show(button.dataset.paymentEvent);
      const nextButton = events.find(candidate => !candidate.disabled) || resetButton;
      nextButton.focus();
    });
  }
  resetButton.addEventListener('click', () => {
    form.reset();
    staffTime.textContent = '';
    show('choose');
    times.querySelector('input').focus();
  });
  show('choose');
})();
