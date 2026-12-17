const menu = document.querySelector('[data-menu]');
const nav = document.querySelector('[data-nav]');

menu?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});

nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
}));

const form = document.querySelector('[data-form]');
const result = document.querySelector('[data-result]');
const output = document.querySelector('[data-output]');
const copy = document.querySelector('[data-copy]');
const emailSend = document.querySelector('[data-email-send]');
const whatsappSend = document.querySelector('[data-whatsapp-send]');

const { interest, plan, dates, travellers, message } = form.elements;
const sources = ['reddit', 'facebook', 'tripadvisor', 'instagram', 'youtube', 'tiktok'];
const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
let host = '';
if (document.referrer) {
  try { host = new URL(document.referrer).hostname; } catch {}
}
const ref = sources.find(name => host === name + '.com' || host.endsWith('.' + name + '.com'));
const source = sources.includes(tag) ? tag : ref;
const originLine = source ? 'Website via ' + source : 'Website';
const whatsapp = 'https://wa.me/8618980723020?text=';
const email = 'mailto:heresjiani@gmail.com?subject=';
const direct = document.querySelectorAll('.direct-contact a');
const intro = 'Hi Jiani! I found you through your website' + (source ? ' via ' + source : '') + '.';
direct[0].href = whatsapp + encodeURIComponent(intro);
direct[1].href = email + encodeURIComponent('Chengdu enquiry · ' + originLine);

function syncForm() {
  const check = interest.value === 'check';
  document.querySelector('[data-plan]').hidden = !check;
  plan.required = check;
  plan.disabled = !check;
  plan.setCustomValidity('');
  result.hidden = true;
}
document.querySelectorAll('a[href="#inquiry"]').forEach(link => {
  link.addEventListener('click', () => {
    const kind = link.dataset.kind || 'check';
    if (interest.value !== kind) {
      interest.value = kind;
      syncForm();
    }
  });
});
interest.addEventListener('change', syncForm);
form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  result.hidden = true;
});
syncForm();
form.hidden = false;
form.addEventListener('submit', event => {
  event.preventDefault();
  for (const field of [dates, travellers, plan, message]) {
    if (field.required && !field.value.trim()) {
      field.setCustomValidity('Please add a few details.');
      field.reportValidity();
      return;
    }
  }
  const topic = interest.selectedOptions[0].text;
  const draft = [
    'Hi Jiani! I’m interested in ' + topic + '.',
    'Chengdu dates: ' + dates.value.trim(),
    'Group size: ' + travellers.value.trim(),
    ...(plan.disabled ? [] : ['My rough plan: ' + plan.value.trim()]),
    'My question: ' + message.value.trim(),
    '', 'Source: ' + originLine
  ].join('\n');
  output.textContent = draft;
  emailSend.href = email + encodeURIComponent('Chengdu enquiry · ' + topic) + '&body=' + encodeURIComponent(draft);
  whatsappSend.href = whatsapp + encodeURIComponent(draft);
  result.hidden = false;
  result.focus({preventScroll:true});
  result.scrollIntoView({block:'center'});
});

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    copy.textContent = 'Copied ✓';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(output);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copy.textContent = 'Selected · Copy manually';
  }
  setTimeout(() => { copy.textContent = 'Copy message'; }, 2200);
});
