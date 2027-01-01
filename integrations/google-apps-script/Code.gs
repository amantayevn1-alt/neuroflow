/**
 * NEUROFLOW — приём заявок с сайта.
 * Записывает каждую заявку новой строкой в Google Таблицу и присылает письмо на вашу почту.
 *
 * Куда вставлять: Google Таблица → Расширения → Apps Script → заменить весь код этим файлом.
 * Пошаговая инструкция — в файле НАСТРОЙКА-ЗАЯВОК.md в корне проекта.
 */

// Секретное слово. Должно совпадать с LEAD_WEBHOOK_SECRET на сайте.
// (В файле Code.local.gs оно уже вписано — используйте его, если он у вас есть.)
const SECRET = 'ВСТАВЬТЕ_СЮДА_СЕКРЕТ';

// Куда присылать письма. Пусто = на почту владельца этой таблицы.
const NOTIFY_EMAIL = '';

// ID таблицы — нужен, только если скрипт создан отдельно (не через «Расширения → Apps Script»).
// Это часть ссылки на таблицу между /d/ и /edit.
const SHEET_ID = '';

// Название листа, куда пишутся заявки (создастся сам).
const SHEET_NAME = 'Заявки';

const HEADERS = ['Дата и время', 'Имя', 'Контакт', 'Тариф', 'Задача', 'Источник'];
const MAX_LEN = 3000;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!SECRET || SECRET === 'ВСТАВЬТЕ_СЮДА_СЕКРЕТ' || data.secret !== SECRET) {
      return json_({ ok: false, error: 'forbidden' });
    }

    const lead = {
      name: safe_(data.name),
      contact: safe_(data.contact),
      plan: safe_(data.plan),
      message: safe_(data.message),
      source: safe_(data.source),
    };
    if (!lead.name || !lead.contact) {
      return json_({ ok: false, error: 'empty' });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getSheet_();
      sheet.appendRow([new Date(), lead.name, lead.contact, lead.plan, lead.message, lead.source]);
    } finally {
      lock.releaseLock();
    }

    const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: to,
      subject: 'Новая заявка с сайта: ' + lead.name,
      body: [
        'Новая заявка с сайта ' + lead.source,
        '',
        'Имя: ' + lead.name,
        'Контакт: ' + lead.contact,
        'Тариф: ' + lead.plan,
        '',
        'Задача:',
        lead.message,
        '',
        'Все заявки: ' + getSpreadsheet_().getUrl(),
      ].join('\n'),
    });

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

/** Проверка «живой» ли скрипт — открывается в браузере по ссылке веб-приложения */
function doGet() {
  return json_({ ok: true, service: 'neuroflow-leads' });
}

/**
 * Запустите эту функцию ОДИН раз вручную (кнопка «Выполнить»), чтобы выдать скрипту разрешения.
 * Она создаст лист «Заявки» и пришлёт тестовое письмо.
 */
function testSetup() {
  const sheet = getSheet_();
  const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  MailApp.sendEmail(to, 'NEUROFLOW: проверка уведомлений', 'Если вы видите это письмо — уведомления о заявках настроены. Лист: ' + sheet.getName());
  console.log('Готово. Тестовое письмо отправлено на ' + to);
}

function getSpreadsheet_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(5, 420);
  }
  return sheet;
}

/** Обрезает длину и не даёт тексту стать формулой в таблице (=, +, -, @) */
function safe_(value) {
  let s = String(value == null ? '' : value).slice(0, MAX_LEN).trim();
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
