<script lang="ts">
  import { resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import portrait from '../../../images/editorial-campaign.webp';
  import {
    parseStaffDate,
    staffDateInput,
    staffDateTime,
    staffServiceLabel,
    type StaffBooking,
    type StaffPageData,
    type StaffPageFeedback
  } from '$lib/staff';
  import BookingDetails from './BookingDetails.svelte';

  let { data, form }: { data: StaffPageData; form: StaffPageFeedback | null } = $props();
  const review = $derived(data.mode === 'review');
  const diaryPath = $derived(resolve(review ? '/staff/review' : '/staff'));
  const views = [
    { label: 'Inbox', value: 'inbox' },
    { label: 'Changes', value: 'changes' },
    { label: 'Needs review', value: 'review' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'History', value: 'history' },
    { label: 'All', value: 'all' }
  ] as const;
  type View = (typeof views)[number]['value'];

  const closed = new Set(['Declined', 'Cancelled', 'Resolved']);
  const dayLabel = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', dateStyle: 'full' });
  const timeLabel = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', timeStyle: 'short' });
  const asDay = (day: string) => new Date(day + 'T12:00:00Z');
  const serviceLabel = staffServiceLabel;
  const isInbox = (row: StaffBooking) => row.status === 'Pending' || row.status === 'Needs review';
  const matchesView: Record<View, (row: StaffBooking) => boolean> = {
    inbox: isInbox,
    changes: row => row.kind === 'change' && row.status === 'Pending',
    review: row => row.status === 'Needs review' || (row.kind === 'complaint' && row.status === 'Pending'),
    confirmed: row => row.status === 'Confirmed',
    history: row => closed.has(row.status),
    all: () => true
  };

  let workspace = $state<'requests' | 'schedule'>('requests');
  let view = $state<View>('inbox');
  let search = $state('');
  let relatedEmail = $state('');
  let chosen = $state('');
  let selectedDay = $state('');
  let selectedStylist = $state('');
  let searchInput: HTMLInputElement | undefined = $state();
  let details: ReturnType<typeof BookingDetails> | undefined = $state();
  let ready = $state(false);
  onMount(() => {
    ready = true;
  });

  const bookings = $derived(data.diary?.bookings ?? []);
  const confirmed = $derived(
    bookings.filter(row => row.status === 'Confirmed' && row.start && row.end).sort((a, b) => a.start.localeCompare(b.start))
  );
  const date = $derived(selectedDay || data.today);
  const scheduled = $derived(bookingsOn(date));
  const agenda = $derived(
    (data.diary?.stylists ?? [])
      .filter(stylist => !selectedStylist || stylist === selectedStylist)
      .map(stylist => ({
        stylist,
        appointments: scheduled.filter(row => row.stylist === stylist)
      }))
  );
  const stats = $derived({
    pending: bookings.filter(matchesView.inbox).length,
    today: bookingsOn(data.today).length,
    changes: bookings.filter(matchesView.changes).length,
    review: bookings.filter(matchesView.review).length
  });
  const query = $derived(search.trim().toLowerCase());
  const visible = $derived(
    bookings.filter(
      row =>
        matchesView[view](row) &&
        (relatedEmail
          ? row.email.toLowerCase() === relatedEmail
          : !query ||
            [row.customer, row.email, row.service, serviceLabel(row), row.id, row.stylist].some(value =>
              value.toLowerCase().includes(query)
            ))
    )
  );
  const actionId = $derived(form && 'id' in form ? form.id : '');
  const selected = $derived(
    visible.find(row => row.id === chosen) ??
      (chosen && chosen === actionId ? bookings.find(row => row.id === chosen) : undefined) ??
      (relatedEmail && visible.length !== 1 ? undefined : visible[0])
  );
  const feedback = $derived(form && actionId === selected?.id ? form : undefined);

  function shiftDay(day: string, offset: number) {
    const value = asDay(day);
    value.setUTCDate(value.getUTCDate() + offset);
    return value.toISOString().slice(0, 10);
  }

  function bookingsOn(day: string) {
    const start = parseStaffDate(day + 'T00:00');
    const end = parseStaffDate(shiftDay(day, 1) + 'T00:00');
    return confirmed.filter(row => row.start < end && row.end > start);
  }

  function chooseDate(day: string) {
    if (!day || parseStaffDate(day + 'T00:00')) selectedDay = day;
  }

  function agendaTime(value: string) {
    return staffDateInput(value).startsWith(date) ? timeLabel.format(new Date(value)) : staffDateTime(value);
  }

  function show(next: View, clearSearch = false) {
    workspace = 'requests';
    view = next;
    chosen = '';
    relatedEmail = '';
    if (clearSearch) search = '';
  }

  function showToday() {
    selectedDay = '';
    selectedStylist = '';
    workspace = 'schedule';
  }

  async function open(row: StaffBooking, focus = false) {
    chosen = row.id;
    await tick();
    if (focus || window.matchMedia('(max-width: 760px)').matches) details?.focusHeading();
  }

  async function fromSchedule(row: StaffBooking) {
    show('confirmed', true);
    await open(row, true);
  }

  async function related(row: StaffBooking) {
    show('confirmed');
    search = row.email;
    relatedEmail = row.email.toLowerCase();
    const matches = confirmed.filter(candidate => candidate.email.toLowerCase() === relatedEmail);
    if (matches.length === 1) await open(matches[0], true);
    else {
      await tick();
      searchInput?.focus();
    }
  }
</script>

<svelte:head>
  <title>Staff diary | Crown &amp; Curls</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<a class="skip-link" href="#main">Skip to diary</a>
<div class="staff-shell">
  <header class="staff-header">
    <a href={resolve('/')} class="wordmark staff-brand" aria-label="Crown and Curls home">
      <svg class="wordmark-crown" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" />
      </svg>
      <span>Crown <i>&amp;</i> Curls</span>
    </a>
    {#if data.staff}
      <div class="staff-account">
        <span>{data.staff.email}</span>
        <form method="POST" action="?/signOut">
          <button class="staff-button staff-button-quiet" type="submit">Sign out</button>
        </form>
      </div>
    {:else}
      <a href={resolve('/')} class="staff-text-button">Back to website <span aria-hidden="true">↗</span></a>
    {/if}
  </header>

  {#if !data.staff}
    <main class="staff-login" id="main">
      <div class="staff-login-copy">
        <p class="staff-label">{review ? 'Capstone marker access' : 'Private staff access'}</p>
        <h1>Salon <i>diary.</i></h1>
        <p>
          {review ? 'Sign in with the reviewer account to open the live diary.' : 'Review new enquiries and manage the stylist schedules.'}
        </p>
        {#if data.signinError || form?.message}
          <p class="staff-notice staff-notice-error" role="alert">{data.signinError || form?.message}</p>
        {/if}
        {#if data.mode === 'unavailable'}
          <p class="staff-notice">Staff sign-in is being configured.</p>
        {:else}
          <form method="POST" action="?/signIn" class:staff-review-login={review}>
            {#if review}
              <label>Email <input name="email" type="email" autocomplete="username" required /></label>
              <label>Password <input name="password" type="password" autocomplete="current-password" required /></label>
            {/if}
            <button class="staff-button staff-button-primary" type="submit">
              {review ? 'Sign in to review' : data.mode === 'demo' ? 'Open demo diary' : 'Sign in with Google'}
              <span aria-hidden="true">↗</span>
            </button>
          </form>
          <p class="staff-hint">
            {review
              ? 'Read-only access. Customer details are hidden.'
              : data.mode === 'demo'
                ? 'Local preview with sample requests.'
                : 'Use your approved staff Google account.'}
          </p>
        {/if}
      </div>
      <figure class="staff-login-photo">
        <img src={portrait} alt="A client beside a brass mirror in the Crown and Curls salon" fetchpriority="high" />
      </figure>
    </main>
  {:else}
    <main class="staff-diary" id="main">
      <section class="staff-intro" aria-labelledby="staff-title">
        <div>
          <p class="staff-label">{review ? 'Capstone review' : data.staff.demo ? 'Staff preview' : 'Staff workspace'}</p>
          <h1 id="staff-title">Salon <i>diary.</i></h1>
          <p class="staff-diary-date"><time datetime={data.today}>{dayLabel.format(asDay(data.today))}</time> <span>· Lagos time</span></p>
        </div>
        {#if data.diary}
          <div class="staff-source">
            {#if review}
              <p class="staff-label">Live bookings</p>
              <p>View the same requests and schedules the team sees.</p>
              <p class="staff-hint">Read-only access. Customer details are hidden.</p>
            {:else}
              <p class="staff-label">Booking sources</p>
              <p>Google Form <span aria-hidden="true">→</span> Private Sheet <span aria-hidden="true">↔</span> Stylist calendars</p>
              <p class="staff-hint">
                {data.staff.demo
                  ? 'Sample requests and simulated email.'
                  : data.diary.emailEnabled
                    ? 'Automatic emails enabled'
                    : 'Client emails are sent manually'}
              </p>
            {/if}
          </div>
        {/if}
      </section>

      {#if data.error}
        <p class="staff-notice staff-notice-error" role="alert">{data.error}</p>
        <a class="staff-button" href={diaryPath}>Refresh diary</a>
      {:else if data.diary}
        <div class="staff-overview" role="group" aria-label="Diary overview">
          <button type="button" disabled={!ready} onclick={() => show('inbox', true)}>
            <span>Awaiting review</span><strong>{stats.pending}</strong><span aria-hidden="true">↗</span>
          </button>
          <button type="button" disabled={!ready} onclick={showToday}>
            <span>Booked today</span><strong>{stats.today}</strong><span aria-hidden="true">↗</span>
          </button>
          <button type="button" disabled={!ready} onclick={() => show('changes', true)}>
            <span>Change requests</span><strong>{stats.changes}</strong><span aria-hidden="true">↗</span>
          </button>
          <button type="button" disabled={!ready} onclick={() => show('review', true)}>
            <span>Needs attention</span><strong>{stats.review}</strong><span aria-hidden="true">↗</span>
          </button>
        </div>

        <div class="staff-toolbar">
          <div class="staff-navigation" role="group" aria-label="Diary views">
            <button type="button" disabled={!ready} aria-pressed={workspace === 'requests'} onclick={() => (workspace = 'requests')}>
              Requests
            </button>
            <button type="button" disabled={!ready} aria-pressed={workspace === 'schedule'} onclick={() => (workspace = 'schedule')}>
              Stylist schedule
            </button>
          </div>
          <a href={diaryPath} class="staff-text-button" data-sveltekit-reload>Refresh diary <span aria-hidden="true">↻</span></a>
        </div>

        {#if workspace === 'requests'}
          <div class="staff-workspace">
            <section class="staff-queue" aria-labelledby="staff-queue-title">
              <div class="staff-queue-head">
                <h2 id="staff-queue-title">Requests</h2>
                <span class="staff-queue-count">{visible.length}</span>
              </div>
              <label class="staff-search">
                <span class="staff-label">Find a request</span>
                <input
                  type="search"
                  disabled={!ready}
                  placeholder={review ? 'Style or reference' : 'Name, email, style or reference'}
                  bind:value={search}
                  bind:this={searchInput}
                  oninput={() => (relatedEmail = '')}
                />
              </label>
              <div class="staff-filters" aria-label="Filter requests" role="group">
                {#each views as filter (filter.value)}
                  <button type="button" disabled={!ready} aria-pressed={view === filter.value} onclick={() => show(filter.value)}>
                    {filter.label}
                  </button>
                {/each}
              </div>
              {#if relatedEmail && visible.length > 1}
                <p class="staff-hint">Match the appointment date to the client’s request.</p>
              {/if}
              {#if visible.length}
                <ul class="staff-request-list" aria-label="Booking requests">
                  {#each visible as row (row.id)}
                    <li>
                      <button
                        type="button"
                        class="staff-request"
                        disabled={!ready}
                        aria-pressed={selected?.id === row.id}
                        onclick={() => open(row)}
                      >
                        <span>
                          <strong>{row.customer || 'Customer request'}</strong>
                          <span>{serviceLabel(row)}</span>
                          {#if row.start || row.received}<small>
                              {row.start ? staffDateTime(row.start) : staffDateTime(row.received)}
                            </small>{/if}
                        </span>
                        <span class="staff-status" data-status={row.status}>{row.status}</span>
                      </button>
                    </li>
                  {/each}
                </ul>
              {:else}
                <p class="staff-empty">
                  {relatedEmail
                    ? 'No confirmed appointments for this email.'
                    : query
                      ? 'No requests match your search.'
                      : 'No requests in this view.'}
                </p>
              {/if}
            </section>

            {#if selected}
              {#key selected.id}
                <BookingDetails
                  row={selected}
                  readonly={review}
                  diary={data.diary}
                  {feedback}
                  onRelated={related}
                  onSubmit={() => (chosen = selected?.id ?? '')}
                  bind:this={details}
                />
              {/key}
            {:else}
              <section class="staff-details staff-details-empty" aria-label="Request details">
                <h2>Request details</h2>
                <p>
                  {review
                    ? 'Select a request to see its service, time and status.'
                    : 'Select a request to see client notes and booking actions.'}
                </p>
              </section>
            {/if}
          </div>
        {:else}
          <section class="staff-schedule" aria-labelledby="staff-schedule-title">
            <div class="staff-schedule-head">
              <div>
                <h2 id="staff-schedule-title">Stylist schedule</h2>
                <p>Confirmed appointments · Lagos time</p>
              </div>
              <div class="staff-schedule-controls">
                <label>
                  <span class="staff-label">Date</span>
                  <input type="date" value={date} onchange={event => chooseDate(event.currentTarget.value)} />
                </label>
                <label>
                  <span class="staff-label">Stylist</span>
                  <select bind:value={selectedStylist}>
                    <option value="">All stylists</option>
                    {#each data.diary.stylists as stylist (stylist)}<option value={stylist}>{stylist}</option>{/each}
                  </select>
                </label>
              </div>
            </div>
            <div class="staff-schedule-day">
              <h3><time datetime={date}>{dayLabel.format(asDay(date))}</time></h3>
              <div class="staff-day-controls">
                <button
                  type="button"
                  class="staff-button staff-button-quiet"
                  aria-label="Previous day"
                  onclick={() => chooseDate(shiftDay(date, -1))}
                >
                  ←
                </button>
                <button type="button" class="staff-button staff-button-quiet" onclick={() => (selectedDay = '')}>Today</button>
                <button
                  type="button"
                  class="staff-button staff-button-quiet"
                  aria-label="Next day"
                  onclick={() => chooseDate(shiftDay(date, 1))}
                >
                  →
                </button>
              </div>
            </div>
            <div class="staff-agenda">
              {#each agenda as { stylist, appointments } (stylist)}
                <section class="staff-agenda-stylist" aria-label={stylist + ' schedule'}>
                  <h3>{stylist}</h3>
                  {#if appointments.length}
                    <ul class="staff-request-list">
                      {#each appointments as row (row.id)}
                        <li>
                          <button class="staff-agenda-booking" type="button" onclick={() => fromSchedule(row)}>
                            <span>{agendaTime(row.start)}–{agendaTime(row.end)}</span>
                            <span><strong>{row.customer || 'Customer request'}</strong><small>{row.service}</small></span>
                            <span aria-hidden="true">↗</span>
                          </button>
                        </li>
                      {/each}
                    </ul>
                  {:else}
                    <p class="staff-empty">No confirmed appointments.</p>
                  {/if}
                </section>
              {:else}
                <p class="staff-empty">No stylist calendars are configured.</p>
              {/each}
            </div>
            <p class="staff-hint">Calendar holds may also affect availability. The diary checks Calendar when you confirm a time.</p>
          </section>
        {/if}
      {/if}
    </main>
  {/if}
</div>
