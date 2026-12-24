/**
 * DigiDuck EduLab: importação editorial opcional a partir do Google Sheets.
 * 1. Numa folha nova: Extensões > Apps Script, cola este ficheiro e executa criarModelo().
 * 2. Preenche uma linha por novidade. Nas listas, separa os itens com quebras de linha (Alt+Enter).
 * 3. Menu DigiDuck > Exportar JSON. Importa o ficheiro em Administração > Importar e exportar.
 * As novidades entram sempre como rascunho.
 */
var COMUNS = ['id', 'tool', 'announced', 'verified', 'difficulty', 'minutes', 'licence', 'availability', 'ai', 'age18', 'levels', 'areas', 'strategies', 'digcomp', 'tryUrl', 'sourceUrl', 'sourceName', 'helpUrl'];
var TEXTO = ['title', 'summary', 'rollout', 'licenceText', 'why', 'audience', 'prior', 'example', 'prompt', 'challenge'];
var LISTA = ['whatsNew', 'objectives', 'resources', 'steps', 'inclusion', 'assessment', 'ethics', 'limits', 'questions'];
function cabecalhos() { var c = COMUNS.slice(); ['pt', 'en'].forEach(function (l) { TEXTO.concat(LISTA, ['scenarioTitle', 'scenarioPhases']).forEach(function (k) { c.push(l + '.' + k); }); }); return c; }
function onOpen() { SpreadsheetApp.getUi().createMenu('DigiDuck').addItem('Criar modelo', 'criarModelo').addItem('Exportar JSON', 'exportarJson').addToUi(); }
function criarModelo() { var ss = SpreadsheetApp.getActive(); var s = ss.getSheetByName('Novidades') || ss.insertSheet('Novidades'); var c = cabecalhos(); s.getRange(1, 1, 1, c.length).setValues([c]).setFontWeight('bold').setBackground('#E8F0FE'); s.setFrozenRows(1); }
function linhas(v) { return String(v || '').split(/\n/).map(function (x) { return x.trim(); }).filter(String); }
function codigos(v) { return String(v || '').split(/[\s,;]+/).filter(String); }
function data(v) { return v instanceof Date ? Utilities.formatDate(v, 'Europe/Lisbon', 'yyyy-MM-dd') : String(v || ''); }
function exportarJson() {
  var s = SpreadsheetApp.getActive().getSheetByName('Novidades'); if (!s) { SpreadsheetApp.getUi().alert('Cria primeiro o modelo.'); return; }
  var v = s.getDataRange().getValues(); var h = v.shift();
  var news = v.filter(function (r) { return r.join('') !== ''; }).map(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = r[i]; }); var n = {};
    ['id', 'tool', 'licence', 'availability', 'tryUrl', 'sourceUrl', 'sourceName', 'helpUrl'].forEach(function (k) { n[k] = String(o[k] || ''); });
    n.announced = data(o.announced); n.verified = data(o.verified); n.difficulty = Number(o.difficulty) || 1; n.minutes = Number(o.minutes) || 30; n.ai = o.ai === true || /^(sim|true|x)$/i.test(o.ai); n.age18 = o.age18 === true || /^(sim|true|x)$/i.test(o.age18);
    ['levels', 'areas', 'strategies', 'digcomp'].forEach(function (k) { n[k] = codigos(o[k]); });
    ['pt', 'en'].forEach(function (l) { var g = {}; TEXTO.forEach(function (k) { g[k] = String(o[l + '.' + k] || ''); }); LISTA.forEach(function (k) { g[k] = linhas(o[l + '.' + k]); }); g.scenario = { title: String(o[l + '.scenarioTitle'] || ''), phases: linhas(o[l + '.scenarioPhases']) }; n[l] = g; }); return n; });
  var json = JSON.stringify({ version: 1, news: news }, null, 2); var url = 'data:application/json;base64,' + Utilities.base64Encode(json, Utilities.Charset.UTF_8);
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput('<p style="font-family:sans-serif">' + news.length + ' novidade(s).</p><a style="font-family:sans-serif" download="digiduck-importar.json" href="' + url + '">Descarregar JSON</a>').setWidth(320).setHeight(120), 'Exportar para o DigiDuck');
}
