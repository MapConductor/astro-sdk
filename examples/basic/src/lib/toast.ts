/** The examples' useToast + <Toast>: messages stacked over the map, gone after 3 s or on click. */
export function showToast(text: string): void {
  const stack = document.getElementById('toast-stack');
  if (!stack) return;
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.textContent = text;
  const remove = () => item.remove();
  item.addEventListener('click', remove);
  setTimeout(remove, 3000);
  stack.append(item);
}
