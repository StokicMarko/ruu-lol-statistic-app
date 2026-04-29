const EXAMPLES = [
  { riotId: 'Ruu#EUW',    platform: 'euw1' },
  { riotId: 'Caps#EUW',   platform: 'euw1' },
  { riotId: 'Faker#KR1',  platform: 'kr'   },
];

export function renderHome(view) {
  view.innerHTML = `
    <section class="empty">
      <h1>Look up a summoner</h1>
      <p>Type a Riot ID like <strong>Caps#EUW</strong> in the search bar above.</p>
      <p>Try one of these:</p>
      <div class="examples">
        ${EXAMPLES.map(
          (e) =>
            `<button data-riot-id="${e.riotId}" data-platform="${e.platform}">${e.riotId}</button>`
        ).join('')}
      </div>
    </section>
  `;
  view.querySelectorAll('.examples button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const riotId = btn.dataset.riotId;
      const platform = btn.dataset.platform;
      location.hash = `#/summoner/${platform}/${encodeURIComponent(riotId)}`;
    });
  });
}
