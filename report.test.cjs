// Run with: node report.test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const app = vm.createContext({ window: {} });
vm.runInContext(html.split('<script>')[1].split('</script>')[0], app);

const check = (code) => vm.runInContext(code, app);
const report = () => check('generateReport("test")').replaceAll('\u00a0', ' ');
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
expect('💰 Остаток наличных: 1 000 ₽', 'Получено: 900 ₽', 'Перевод 02:35: 900 ₽');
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
expect('Чеков: 5', 'Продажи: 5 360 ₽', 'Скидки: 90 ₽', '💵 Наличные: 1 310 ₽', '📱 Переводы: 1 600 ₽',
    '💳 Терминал: 1 800 ₽', '📝 Долг: 650 ₽', 'Получено: 4 710 ₽', '💸 Расходы из кассы: 510 ₽',
    '💰 Остаток наличных: 1 800 ₽');
check('state.deliveryCash = false');
expect('💰 Остаток наличных: 2 200 ₽', '💸 Расходы из кассы: 110 ₽');
assert.ok(check('balanced(state.clients[4])'));
check('state.clients[4].discount = 10');
assert.ok(!check('balanced(state.clients[4])'));
assert.equal(check('total({items:[{sum:105}],discount:10})'), 95);
console.log('Report checks passed');
