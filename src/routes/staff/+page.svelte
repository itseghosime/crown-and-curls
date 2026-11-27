<script lang="ts">
  import { enhance } from '$app/forms';
  import { resolve } from '$app/paths';
  import { tick } from 'svelte';
  import portrait from '../../../images/editorial-campaign.webp';
  import { staffDateInput, staffDateTime, type StaffBooking } from '$lib/staff';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
  const views = [
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'History', value: 'history' },
    { label: 'All', value: 'all' }
  ] as const;
  type View = (typeof views)[number]['value'];

  let view = $state<View>('pending');
  let search = $state('');
  let chosen = $state('');
  let saving = $state(false);
  let detailsHeading: HTMLHeadingElement | undefined = $state();

  const history = (row: StaffBooking) => ['Declined', 'Cancelled', 'Resolved'].includes(row.status);
  const pending = (row: StaffBooking) => row.status === 'Pending' || row.status === 'Needs review';
  const bookings = $derived(data.diary?.bookings ?? []);
  const pendingCount = $derived(bookings.filter(pending).length);
  const confirmedCount = $derived(bookings.filter(row => row.status === 'Confirmed').length);
  const query = $derived(search.trim().toLowerCase());
  const visible = $derived(
    bookings.filter(
      row =>
        (view === 'all' ||
          (view === 'pending' && pending(row)) ||
          (view === 'confirmed' && row.status === 'Confirmed') ||
          (view === 'history' && history(row))) &&
        (!query || [row.customer, row.email, row.service, row.id].some(value => value.toLowerCase().includes(query)))
    )
  );
  const selected = $derived(bookings.find(row => row.id === chosen) ?? visible[0]);
  const feedback = $derived(form && 'id' in form && form.id === selected?.id ? form : undefined);

  const label = (row: StaffBooking) => (row.kind === 'change' ? 'Change or cancellation' : row.service);
  const reference = (row: StaffBooking) => row.id.slice(0, 8).toUpperCase();
  const emailLink = (row: StaffBooking) =>
    'mailto:' + encodeURIComponent(row.email) + '?subject=' + encodeURIComponent('Crown & Curls booking ' + reference(row));

  function show(next: View) {
    view = next;
    chosen = '';
  }

  async function open(row: StaffBooking) {
    chosen = row.id;
    await tick();
    if (window.matchMedia('(max-width: 760px)').matches) detailsHeading?.focus();
  }

  async function related(row: StaffBooking) {
    view = 'confirmed';
    search = row.email;
    const original = bookings.find(
      candidate => candidate.status === 'Confirmed' && candidate.email.toLowerCase() === row.email.toLowerCase()
    );
    if (original) await open(original);
    else chosen = '';
  }
</script>

<svelte:head>
  <title>Staff diary | Crown &amp; Curls</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="staff-shell">
  <header class="staff-header">
    <a href={resolve('/')} class="staff-brand" aria-label="Crown and Curls home">Crown <i>&amp; Curls</i></a>
    {#if data.staff}
      <div class="staff-account">
        <span>{data.staff.email}</span>
        <form method="POST" action="?/signOut">
          <button class="staff-text-button" type="submit">Sign out</button>
        </form>
      </div>
    {:else}
      <a href={resolve('/')} class="staff-text-button">Back to website</a>
    {/if}
  </header>

  {#if !data.staff}
    <main class="staff-login" id="main">
      <div class="staff-login-copy">
        <p class="staff-label">Staff access</p>
        <h1>Salon <i>diary.</i></h1>
        <p>Review appointment requests and manage the styling diary from one place.</p>
        {#if data.signinError || form?.message}
          <p class="staff-notice staff-notice-error" role="alert">{data.signinError || form?.message}</p>
        {/if}
        {#if data.mode === 'unavailable'}
          <p class="staff-notice">Staff sign-in is being configured.</p>
        {:else}
          <form method="POST" action="?/signIn">
            <button class="staff-button staff-button-primary" type="submit">
              {data.mode === 'demo' ? 'Open demo diary' : 'Sign in with Google'} <span aria-hidden="true">↗</span>
            </button>
          </form>
          {#if data.mode === 'demo'}<p class="staff-hint">Local preview with sample requests.</p>{/if}
        {/if}
      </div>
      <img src={portrait} alt="A client beside a brass mirror in the Crown and Curls salon" />
    </main>
  {:else}
    <main class="staff-diary" id="main">
      <div class="staff-intro">
        <div>
          <p class="staff-label">{data.staff.demo ? 'Staff preview' : 'Staff workspace'}</p>
          <h1>Salon <i>diary.</i></h1>
        </div>
        {#if data.diary}
          <dl class="staff-counts">
            <div>
              <dt>Awaiting review</dt>
              <dd>{pendingCount}</dd>
            </div>
            <div>
              <dt>Confirmed</dt>
              <dd>{confirmedCount}</dd>
            </div>
          </dl>
        {/if}
      </div>
      {#if data.staff.demo}
        <p class="staff-notice">Sample requests and calendars. Email delivery is simulated.</p>
      {/if}
      {#if data.error}
        <p class="staff-notice staff-notice-error" role="alert">{data.error}</p>
        <a class="staff-button" href={resolve('/staff')}>Refresh diary</a>
      {:else if data.diary}
        <div class="staff-workspace">
          <section class="staff-queue" aria-labelledby="staff-queue-title">
            <div class="staff-queue-head">
              <h2 id="staff-queue-title">Requests</h2>
              <a href={resolve('/staff')} class="staff-text-button">Refresh</a>
            </div>
            <label class="staff-search">
              <span class="staff-label">Find a request</span>
              <input type="search" placeholder="Name, email or reference" bind:value={search} />
            </label>
            <div class="staff-filters" aria-label="Filter requests" role="group">
              {#each views as filter (filter.value)}
                <button type="button" aria-pressed={view === filter.value} onclick={() => show(filter.value)}>{filter.label}</button>
              {/each}
            </div>
            {#if visible.length}
              <ul class="staff-request-list" aria-label="Booking requests">
                {#each visible as row (row.id)}
                  <li>
                    <button type="button" class="staff-request" aria-pressed={selected?.id === row.id} onclick={() => open(row)}>
                      <span>
                        <strong>{row.customer || 'Customer request'}</strong>
                        <span>{label(row)}</span>
                      </span>
                      <span class="staff-list-meta">
                        <span class="staff-status" data-status={row.status}>{row.status}</span>
                        {#if row.start}<small>{staffDateTime(row.start)}</small>{/if}
                      </span>
                    </button>
                  </li>
                {/each}
              </ul>
            {:else}
              <p class="staff-empty">{query ? 'No requests match your search.' : 'No requests in this view.'}</p>
            {/if}
          </section>

          {#if selected}
            {@const row = selected}
            {@const openRequest = row.status === 'Pending'}
            {@const todayBooking = row.status === 'Confirmed'}
            {@const retryBooking = row.retryable}
            {@const useTime = row.kind === 'appointment' && (openRequest || todayBooking || retryBooking)}
            <section class="staff-details" aria-labelledby="staff-request-title">
              <div class="staff-detail-head">
                <div>
                  <p class="staff-label">Request {reference(row)}</p>
                  <h2 id="staff-request-title" tabindex="-1" bind:this={detailsHeading}>{row.customer || 'Customer request'}</h2>
                  <p>{label(row)}</p>
                </div>
                <span class="staff-status" data-status={row.status}>{row.status}</span>
              </div>
              <dl class="staff-facts">
                <div>
                  <dt>Email</dt>
                  <dd><a href={emailLink(row)} rel="external">{row.email}</a></dd>
                </div>
                {#if row.received}<div>
                    <dt>Received</dt>
                    <dd>{staffDateTime(row.received)}</dd>
                  </div>{/if}
                {#if row.preferred}<div>
                    <dt>Preferred</dt>
                    <dd>{row.preferred}</dd>
                  </div>{/if}
                {#if row.start}
                  <div>
                    <dt>Appointment</dt>
                    <dd>{row.stylist} · {staffDateTime(row.start)} – {staffDateTime(row.end)} · WAT</dd>
                  </div>
                {/if}
                {#if row.details}<div>
                    <dt>Client notes</dt>
                    <dd>{row.details}</dd>
                  </div>{/if}
                {#if row.notification}<div>
                    <dt>Latest email</dt>
                    <dd>{row.notification}</dd>
                  </div>{/if}
              </dl>
              {#if row.kind === 'change' && openRequest}
                <p class="staff-hint">Review the original appointment before agreeing a change.</p>
                <button type="button" class="staff-button" onclick={() => related(row)}>Find confirmed appointments</button>
              {/if}
              {#if openRequest || todayBooking || (row.status === 'Needs review' && row.hasEvent)}
                {#key row.id + row.revision}
                  <form
                    method="POST"
                    action="?/booking"
                    class="staff-action-form"
                    use:enhance={() => {
                      chosen = row.id;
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
                    {#if useTime}
                      <div class="staff-field-heading">
                        <h3>{todayBooking ? 'Schedule a new time' : 'Set an appointment time'}</h3>
                        <span>Benin City · WAT</span>
                      </div>
                      <div class="staff-field-grid">
                        <label class="staff-stylist">
                          Stylist
                          <select name="stylist" value={row.stylist} required>
                            <option value="">Select stylist</option>
                            {#each data.diary.stylists as stylist (stylist)}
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
                    {#if data.diary.emailEnabled && (useTime || openRequest || todayBooking)}
                      <label class="staff-note">
                        Message to the customer <span>Optional</span>
                        <textarea name="note" rows="2" maxlength="500"></textarea>
                      </label>
                    {/if}
                    <div class="staff-actions">
                      {#if useTime}
                        <button class="staff-button staff-button-primary" name="action" value="confirm" disabled={saving}>
                          {todayBooking ? 'Reschedule' : 'Confirm booking'}
                        </button>
                      {/if}
                      {#if openRequest && row.kind === 'appointment' && data.diary.emailEnabled}
                        <button class="staff-button" name="action" value="offer" disabled={saving}>Offer another time</button>
                      {/if}
                      {#if openRequest && row.kind === 'change'}
                        <button class="staff-button staff-button-primary" name="action" value="resolve" formnovalidate disabled={saving}>
                          Mark resolved
                        </button>
                      {/if}
                      {#if openRequest}
                        <button class="staff-button staff-button-quiet" name="action" value="decline" formnovalidate disabled={saving}>
                          Decline request
                        </button>
                      {/if}
                      {#if row.hasEvent && (todayBooking || row.status === 'Needs review')}
                        <button class="staff-button" name="action" value="refresh" formnovalidate disabled={saving}>
                          Refresh Calendar
                        </button>
                        {#if todayBooking || !retryBooking}
                          <button class="staff-button staff-button-quiet" name="action" value="cancel" formnovalidate disabled={saving}>
                            Cancel booking
                          </button>
                        {/if}
                      {/if}
                    </div>
                  </form>
                {/key}
              {/if}
              {#if saving}<p class="staff-hint" role="status">Updating the diary…</p>{/if}
              {#if feedback?.message}
                <p class="staff-notice" class:staff-notice-error={!('updated' in feedback) || feedback.deliveryIssue} role="status">
                  {feedback.message}
                </p>
              {/if}
            </section>
          {:else}
            <section class="staff-details staff-details-empty" aria-label="Request details">
              <h2>Request details</h2>
              <p>Choose a request to review the client’s details and available actions.</p>
            </section>
          {/if}
        </div>
      {/if}
    </main>
  {/if}
</div>
