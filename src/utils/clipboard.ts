import { showToast } from '../components/Toast';

async function write(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The Clipboard API needs HTTPS and focus; this older path covers the rest.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    const focused = document.activeElement as HTMLElement | null;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    focused?.focus();
    return ok;
  }
}

/** Copies text and confirms with a toast. Pass the colors involved to show them in it. */
export async function copy(text: string, label = text, colors: string[] = []) {
  if (await write(text)) showToast(`Copied ${label}`, colors);
  else showToast("Your browser blocked copying. Select the text and copy it by hand.");
}
