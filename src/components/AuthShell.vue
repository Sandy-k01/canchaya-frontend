<template>
  <div class="auth">
    <aside class="auth__marca">
      <svg class="auth__lineas" viewBox="0 0 420 640" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
        <g fill="none" stroke="currentColor" stroke-width="3">
          <rect x="30" y="60" width="360" height="560" rx="6" />
          <path d="M30 340h360" />
          <circle cx="210" cy="340" r="64" />
          <rect x="110" y="60" width="200" height="90" />
          <rect x="110" y="530" width="200" height="90" />
          <path d="M165 150a46 46 0 0 0 90 0M165 530a46 46 0 0 1 90 0" />
        </g>
      </svg>

      <div class="auth__marca-in">
        <div class="auth__logo">
          <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
            <g fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round">
              <rect x="10" y="13" width="44" height="38" rx="3" /><path d="M32 13v38" /><circle cx="32" cy="32" r="8" />
            </g>
            <circle cx="47" cy="21" r="5.5" fill="#E6F04A" />
          </svg>
          <span>CanchaYa</span>
        </div>

        <h2 class="auth__lema">Reserva tu cancha sin llamar ni esperar.</h2>
        <p class="auth__texto">Mira qué horarios están libres, elige y confirma en un minuto.</p>

        <ul class="auth__datos">
          <li><q-icon name="stadium" size="22px" /> 6 canchas de fútbol, básquet y tenis</li>
          <li><q-icon name="schedule" size="22px" /> Reservas de 1 o 2 horas</li>
          <li><q-icon name="event_busy" size="22px" /> Cancelas hasta 2 horas antes</li>
        </ul>
      </div>
    </aside>

    <main class="auth__form">
      <div class="auth__form-in"><slot /></div>
    </main>
  </div>
</template>

<style scoped>
.auth { min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); background: var(--surface); }
.auth__marca { position: relative; overflow: hidden; background: var(--pitch-deep); color: #fff; display: flex; padding: 48px 56px; }
.auth__lineas { position: absolute; right: -40px; bottom: 0; height: 100%; max-height: 760px; color: rgba(255, 255, 255, 0.1); }
.auth__marca-in { position: relative; display: flex; flex-direction: column; max-width: 520px; }
.auth__logo { display: flex; align-items: center; gap: 10px; font-family: var(--display); font-size: 32px; font-weight: 700; }
.auth__lema { margin-top: 12vh; font-size: clamp(44px, 5.4vw, 74px); font-weight: 700; line-height: 0.96; }
.auth__texto { margin: 20px 0 0; font-size: 18px; color: rgba(255, 255, 255, 0.82); max-width: 34ch; }
.auth__datos { list-style: none; margin: auto 0 0; padding: 48px 0 0; display: grid; gap: 12px; color: rgba(255, 255, 255, 0.9); }
.auth__datos li { display: flex; align-items: center; gap: 12px; }
.auth__form { display: flex; align-items: center; justify-content: center; padding: 40px 28px; }
.auth__form-in { width: 100%; max-width: 400px; }

@media (max-width: 900px) {
  .auth { grid-template-columns: 1fr; }
  .auth__marca { padding: 28px 24px; }
  .auth__lema, .auth__texto, .auth__datos, .auth__lineas { display: none; }
}
</style>
