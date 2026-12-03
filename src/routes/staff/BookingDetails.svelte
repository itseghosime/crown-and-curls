<script lang="ts">
  import { enhance } from '$app/forms';
  import { staffDateInput, staffDateTime, staffServiceLabel, type StaffBooking, type StaffDiary } from '$lib/staff';

  type Feedback = { message?: string; updated?: boolean; deliveryIssue?: boolean };
  let {
    row,
    diary,
    readonly = false,
    feedback,
    onRelated,
    onSubmit
  }: {
    row: StaffBooking;
    diary: StaffDiary;
    readonly?: boolean;
    feedback?: Feedback;
    onRelated: (row: StaffBooking) => void;
    onSubmit: () => void;
  } = $props();

  let heading: HTMLHeadingElement | undefined = $state();
  let saving = $state(false);

  const name = $derived(row.customer || 'Customer request');
  const service = $derived(staffServiceLabel(row));
  const reference = $derived(row.id.slice(0, 8).toUpperCase());
  const pending = $derived(row.status === 'Pending');
  const confirmed = $derived(row.status === 'Confirmed');
  const canSetTime = $derived(row.kind === 'appointment' && (pending || confirmed || row.retryable));
  const canRefresh = $derived(row.hasEvent && (confirmed || row.status === 'Needs review'));
  const canCancel = $derived(canRefresh && (confirmed || !row.retryable));
  const appointment = $derived(row.start && row.end ? staffDateTime(row.start) + ' – ' + staffDateTime(row.end) + ' (Lagos time)' : '');
  const emailLink = $derived(buildEmailLink());

  function buildEmailLink() {
    const salut = row.customer ? 'Hello ' + row.customer + ',' : 'Hello,';
    const updates = {
      Confirmed:
        'Your ' +
        row.service +
        ' appointment is confirmed' +
        (appointment ? ' for ' + appointment : '') +
        (row.stylist ? ' with ' + row.stylist : '') +
        '.',
      Declined: 'Thank you for your request. We are unable to confirm this appointment.',
      Cancelled: 'Your appointment has been cancelled.',
      Resolved:
        row.kind === 'complaint' ? 'We have reviewed your report about your visit.' : 'We have reviewed your appointment change request.'
    };
    const update = row.status === 'Pending' || row.status === 'Needs review' ? '' : updates[row.status];
    const kind = row.kind === 'complaint' ? 'visit report' : 'booking';
    const body = [salut, update, 'Reference ' + reference, 'Crown & Curls'].filter(Boolean).join('\n\n');
    const subject = 'Crown & Curls ' + kind + ' ' + reference;
    return 'mailto:' + encodeURIComponent(row.email) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  export function focusHeading() {
    heading?.focus();
  }
</script>

<section class="staff-details" aria-labelledby="staff-request-title">
  <div class="staff-detail-head">
    <div>
      <p class="staff-label">Request {reference}</p>
      <h2 id="staff-request-title" tabindex="-1" bind:this={heading}>{name}</h2>
      <p>{service}</p>
    </div>
    <span class="staff-status" data-status={row.status}>{row.status}</span>
  </div>
  {#if saving}
    <p class="staff-notice" role="status">Updating the diary…</p>
  {:else if feedback?.message}
    <p class="staff-notice" class:staff-notice-error={!feedback.updated || feedback.deliveryIssue} role="status">{feedback.message}</p>
  {/if}
  <dl class="staff-facts">
    {#if !readonly}
      <div>
        <dt>Email</dt>
        <dd><a href={emailLink} rel="external">{row.email}</a></dd>
      </div>
    {/if}
    {#if row.received}
      <div>
        <dt>Received</dt>
        <dd>{staffDateTime(row.received)}</dd>
      </div>
    {/if}
    {#if row.preferred}
      <div>
        <dt>Preferred time</dt>
        <dd>{row.preferred}</dd>
      </div>
    {/if}
    {#if appointment}
      <div>
        <dt>Appointment</dt>
        <dd>{appointment} · {row.stylist}</dd>
      </div>
    {/if}
    {#if row.details}
      <div class="staff-client-notes">
        <dt>Client notes</dt>
        <dd>{row.details}</dd>
      </div>
    {/if}
    {#if row.notification}
      <div>
        <dt>Latest email</dt>
        <dd>{row.notification}</dd>
      </div>
    {/if}
  </dl>
  {#if !readonly}
    <div class="staff-actions staff-client-actions">
      {#if row.email}<a href={emailLink} class="staff-button staff-button-quiet" rel="external">
          Draft client email <span aria-hidden="true">↗</span>
        </a>{/if}
      {#if pending && row.kind === 'change'}
        <button type="button" class="staff-button staff-button-quiet" onclick={() => onRelated(row)}>Find original appointment</button>
      {/if}
    </div>
    {#if pending && row.kind === 'change'}
      <p class="staff-hint">Update the original appointment before marking this request resolved.</p>
    {:else if pending && row.kind === 'complaint'}
      <p class="staff-hint">Follow up with the guest before marking this report resolved.</p>
    {/if}
  {/if}
  {#if !readonly && (pending || confirmed || canRefresh || canSetTime)}
    {#key row.revision}
      <form
        method="POST"
        action="?/booking"
        class="staff-action-form"
        use:enhance={() => {
          onSubmit();
          saving = true;
          return async ({ update }) => {
            try {
              await update({ reset: false });
            } finally {
              saving = false;
            }
          };
        }}
      >
        <input type="hidden" name="id" value={row.id} />
        <input type="hidden" name="revision" value={row.revision} />
        <div class="staff-field-heading">
          <h3>{confirmed ? 'Manage appointment' : canSetTime ? 'Set appointment time' : 'Request actions'}</h3>
          {#if canSetTime}<span>Benin City · WAT</span>{/if}
        </div>
        {#if canSetTime}
          <div class="staff-field-grid">
            <label class="staff-stylist">
              Stylist
              <select name="stylist" value={row.stylist} required>
                <option value="">Select stylist</option>
                {#each diary.stylists as stylist (stylist)}
                  <option value={stylist} disabled={row.hasEvent && row.stylist !== stylist}>{stylist}</option>
                {/each}
              </select>
            </label>
            <label>
              Start
              <input type="datetime-local" name="start" value={staffDateInput(row.start || row.proposedStart)} required />
            </label>
            <label>
              End
              <input type="datetime-local" name="end" value={staffDateInput(row.end || row.proposedEnd)} required />
            </label>
          </div>
        {/if}
        {#if diary.emailEnabled && row.kind !== 'complaint' && (canSetTime || pending || confirmed)}
          <label class="staff-note">
            Message to the customer <span>Optional</span>
            <textarea name="note" rows="2" maxlength="500"></textarea>
          </label>
        {/if}
        <div class="staff-actions">
          {#if canSetTime}
            <button class="staff-button staff-button-primary" name="action" value="confirm" disabled={saving}>
              {confirmed ? 'Reschedule' : row.retryable ? 'Retry confirmation' : 'Confirm booking'}
            </button>
          {/if}
          {#if pending && row.kind === 'appointment' && diary.emailEnabled}
            <button class="staff-button" name="action" value="offer" disabled={saving}>Offer another time</button>
          {/if}
          {#if pending && row.kind !== 'appointment'}
            <button class="staff-button staff-button-primary" name="action" value="resolve" formnovalidate disabled={saving}>
              Mark resolved
            </button>
          {/if}
          {#if canRefresh}
            <button class="staff-button staff-button-quiet" name="action" value="refresh" formnovalidate disabled={saving}>
              Refresh Calendar
            </button>
          {/if}
        </div>
        {#if (pending && row.kind !== 'complaint') || canCancel}
          <details class="staff-decision">
            <summary>{pending ? 'Decline request' : 'Cancel booking'}</summary>
            <p>{pending ? 'This moves the request to History.' : 'This removes the reservation from the stylist’s Calendar.'}</p>
            <button
              class="staff-button staff-button-quiet"
              name="action"
              value={pending ? 'decline' : 'cancel'}
              formnovalidate
              disabled={saving}
            >
              {pending ? 'Confirm decline' : 'Confirm cancellation'}
            </button>
          </details>
        {/if}
      </form>
    {/key}
  {/if}
</section>
