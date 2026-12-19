// valg af skrivemotor
{
  const sel = document.getElementById('engine'), note = document.getElementById('engNote');
  const show = () => { note.textContent = !Local.gpu() ? t('engNoGpu') : sel.value === 'ai' ? t('engAINote') : t('engTplNote') };
  sel.value = Local.mode();
  if (!Local.gpu()) { sel.value = 'tpl'; sel.querySelector('[value=ai]').disabled = true }
  sel.addEventListener('change', () => { try { localStorage.setItem(LKEY, sel.value) } catch (e) {} show() });
  addEventListener('stickstudio:lang', show);
  show();
  const ap = applyUI; applyUI = function () { const r = ap.apply(this, arguments); try { show() } catch (e) {} return r };
}
