# PixelAgentsRu

Русский язык для [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents) — пиксельного офиса, где агенты Claude Code сидят за столами. В самой программе русского нет.

Проверено на версии 1.7.0. Русские буквы уже есть в её шрифте.

```powershell
npm install --global pixel-agents
node patch.mjs            # подключить
node patch.mjs --remove   # вернуть английский
```

После этого обновите страницу офиса. Перезапускать программу не нужно. Обновление Pixel Agents убирает русский — запустите `node patch.mjs` ещё раз. Чтобы не помнить об этом, поставьте `node patch.mjs` первым действием в задании, которое запускает офис.

## Как это работает

- `patch.mjs` добавляет одну строку в стартовую страницу программы и кладёт рядом два файла. Остальное не меняется.
- `words.js` — словарь. Перевод правится здесь.
- `ru.js` заменяет тексты на странице. Чего нет в словаре, остаётся на английском.

Не переводятся: терминал, ваши названия разговоров, названия мелодий, список изменений версий. Агенты отвечают на том языке, на котором вы с ними говорите.

Перевод неофициальный, лицензия [MIT](LICENSE). Pixel Agents — © Pablo De Lucca и авторы, тоже MIT.

## English

Unofficial Russian translation for Pixel Agents 1.7.0. Run `node patch.mjs` after installing `pixel-agents`; `node patch.mjs --remove` restores English. It adds one line to the app's start page and swaps texts in the browser, nothing else is modified.
