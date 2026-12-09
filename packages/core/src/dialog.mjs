export function syncDialog(element, open) {
  if (open && element.isConnected && !element.open) element.showModal();
  else if (!open && element.open) element.close();
}
