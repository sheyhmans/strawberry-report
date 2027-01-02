// Run with: node report.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const app = vm.createContext({ window: {} });
// Flow separates its data model, report logic and catalog helpers from the UI.
const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => m[1]);
for (const marker of ['let catalog =', 'function generateReport(', 'function artOf(']) {
    const source = scripts.find(script => script.includes(marker));
    assert.ok(source, 'Missing Flow script containing ' + marker);
    vm.runInContext(source, app, {filename: 'index.html (' + marker + ')'});
}

const check = (code) => vm.runInContext(code, app);
const report = () => check('generateReport()').replaceAll('\u00a0', ' ');
const expect = (...lines) => {
    const actual = report().split('\n');
    for (const line of lines) assert.ok(actual.includes(line), line + '\n' + actual.join('\n'));
};
assert.equal(check('weightSum(375, 800)'), 300);
assert.equal(check('weightSum(125, 1500)'), 188);
check(`
    state.startCash = 1000;
    state.clients = [{name: 'A', pay: 'Перевод', time: '02:35', discount: 0, items: [{name:'Ягоды', sum:900}]}];
`);
expect('Касса: 1.000', 'Нал: 0', 'Перевод: 900', '(Перевод 900 02:35)');
check(`
    state.expenses = 110;
    state.clients.push(
        {name:'B', pay:'Нал', discount:10, items:[{name:'Ягоды',sum:900}]},
        {name:'C', pay:'Терминал', discount:0, items:[{name:'Фрукты',sum:1300}]},
        {name:'D', pay:'Долг', discount:0, items:[{name:'Фрукты',sum:450}]},
        {name:'E', pay:'Смешанная', discount:0, parts:[500,700,500,200], items:[
            {name:'Голубика',sum:300},{name:'Букет',sum:1200},{name:'Доставка',type:'delivery',sum:400}
        ]},
        {name:'F', pay:'Нал', discount:0, items:[]}
    );
`);
expect('Касса: 1.000', 'Нал: 800', 'Перевод: 1.600', 'Терминал: 1.800', '(Долг 450)',
    'Доставка - 400', 'Прочее - 110', '(Нал со скидкой 810)');
assert.doesNotMatch(report(), /Начальная касса|Продажи|Получено|Чеков|Итог за вычетом/);
check('state.deliveryCash = false');
expect('Касса: 1.000', 'Нал: 1.200', 'Прочее - 110');
assert.ok(check('balanced(state.clients[4])'));
check('state.clients[4].discount = 10');
assert.ok(!check('balanced(state.clients[4])'));
assert.equal(check('total({items:[{sum:105}],discount:10})'), 95);
check(`
    state.startCash = 10000;
    state.expenses = 0;
    state.deliveryCash = true;
    state.clients = [
        {name:'Клиент 1', pay:'Смешанная', discount:0, prepayment:true, parts:[0,2000,0,0],
            time:'00:41', orderType:'предзаказ', orderDate:'2026-11-28', orderTime:'15:00',
            orderNote:'Остальное во время доставки или самовывоза',
            items:[{type:'custom', name:'Букет из клубники в шоколаде', sum:12000}]},
        {name:'Клиент 2', pay:'Перевод', discount:0, time:'01:17',
            items:[{type:'piece',name:'Ст.банан в шк',qty:2,sum:900},{type:'piece',name:'Ст.ананас',qty:1,sum:500},
                {type:'piece',name:'Ст.фруктовый',qty:1,sum:600},{type:'delivery',name:'Доставка',sum:300}]},
        {name:'Клиент 3', pay:'Нал', discount:0, items:[{type:'piece',name:'Роза красная',qty:1,sum:250}]},
        {name:'Клиент 4', pay:'Перевод', discount:0, orderType:'предзаказ', orderDate:'2026-11-29',
            time:'01:47', items:[{type:'custom', name:'Коробка мама', sum:8500}]}
    ];
`);
assert.ok(check('balanced(state.clients[0])'));
assert.equal(report(), `Касса: 9.950

Клиент: 1 предзаказ на 28.11.26 15:00
Букет из клубники в шоколаде на 12.000
(Предоплата перевод 2.000 00:41)
Остальное во время доставки или самовывоза

Клиент: 2
Ст.банан в шк - 2
Ст.ананас - 1
Ст.фруктовый - 1
Доставка - 300
(Перевод 2.300 01:17)

Клиент: 3
Роза красная - 1
(Нал 250)

Клиент: 4 предзаказ на 29.11.26
Коробка мама на 8.500
(Перевод 8.500 01:47)

Расход:
Доставка - 300

Нал: 0
Перевод: 12.800

Начальная касса: 10.000
Итог за вычетом 50: 9.950`);
check('state.clients.splice(2, 1)');
expect('Касса: 9.700', 'Нал: 0', 'Итог за вычетом 300: 9.700');
check('state.clients[0].parts = [300,0,0,0]');
expect('Касса: 10.000', 'Нал: 0');
assert.doesNotMatch(report(), /Начальная касса|Итог за вычетом/);
check(`
    state.clients = [
        {name:'Клиент 1',discount:0, pay:'Смешанная',time:'02:35',parts:[0,2600,0,0],secondTransfer:450,secondTime:'02:36',
            items:[{type:'piece',name:'Frambini',qty:1,sum:2600}]},
        {name:'Клиент 2',discount:0, pay:'Смешанная',time:'00:40',parts:[5000,2000,0,0],berries:true,
            items:[{type:'piece',name:'Ящик клубники',qty:2,sum:7000}]},
        {name:'Клиент 3',discount:20,pay:'Смешанная',parts:[750,610,0,0],
            items:[{type:'bouquet', name:'Цветочный букет (№38)',sum:1700}]}
    ];
`);
expect('(Перевод 2.150 02:35 перевод 450 02:36)', 'Цветочный букет N 38','(Нал со скидкой 750 перевод 610)',
    'Нал: 750', 'Перевод: 3.210', 'По клубникам:', 'Ящик клубники - 2', '(Нал 5.000 перевод 2.000 00:40)');
assert.match(report(), /По клубникам:\n\nКлиент: 1\n/);
console.log('Report checks passed');
// Flow uses art indices and categories. The lab variant still tests emoji icons.
assert.equal(check("artOf({name:'Роза красная', type:'piece'})"), 15);
assert.equal(check("artOf({name:'Фруктовая корзина', type:'custom'})"), 12);
assert.equal(check("artOf({name:'Букет', type:'bouquet'})"), 10);
assert.equal(check("artOf({name:'Клубника', manualIcon:true})"), 0);
assert.equal(check("artOf({name:'Клубника', art:7})"), 7);
assert.equal(check("categoryOf({name:'Роза красная'})"), 'Цветы');
assert.equal(check("categoryOf({name:'Ст.банана в шк'})"), 'Сладости');
assert.equal(check("categoryOf({name:'Фруктовая корзина'})"), 'Фрукты');
assert.equal(check("total({items:[{sum:1700},{type:'delivery',sum:300}],discount:20})"), 1660);
assert.equal(check('total(state.clients[2])'),1360);
assert.ok(check('balanced(state.clients[2])'));
check('state.expenses = 1000');
expect('Касса: 9.750','Нал: 0','Итог за вычетом 250: 9.750');
assert.ok(report().endsWith('Итог за вычетом 250: 9.750'));
console.log('Catalog and balance checks passed');

// A backup must round-trip without exposing the legacy API key.
check(`
    loadData(clone(initialState), clone(initialCatalog));
    newShift(10000);
    state.apiKey = 'dummy-test-value';
    const backupForTest = JSON.parse(snapshot());
`);
assert.equal(check("Object.hasOwn(backupForTest.state, 'apiKey')"), false);
assert.ok(check('validBackup(backupForTest)'));
check('loadData(backupForTest.state, backupForTest.catalog)');
assert.equal(check('state.startCash'), 10000);
assert.equal(check('catalog.length'), check('initialCatalog.length'));
check('backupForTest.catalog.push(backupForTest.catalog[0])');
assert.ok(!check('validBackup(backupForTest)'));
console.log('Backup checks passed');
