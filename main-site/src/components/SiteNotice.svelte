<script lang="ts">
  import { M3Modal } from '@frc2064/ui';

  const STORAGE_KEY = 'site-notice-accepted';

  // Starts closed so a visitor who already accepted never sees a flash of it.
  let open = $state(false);

  $effect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== 'true') open = true;
    } catch {
      // Private mode. Showing the notice is the safe answer.
      open = true;
    }
  });

  function accept() {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Storage failing is survivable — dismissing is what the user asked for.
    }
    open = false;
  }
</script>

<M3Modal {open} title="This site is a work in progress." maxWidth="md" onclose={accept}>
  <p class="type-body text-on-surface-variant">
    Some pages and content are still being updated. Please continue only if you
    understand that parts of the site may be incomplete.
  </p>
  <div class="mt-8 flex justify-end">
    <button type="button" class="btn btn-filled" onclick={accept}>Accept</button>
  </div>
</M3Modal>
