# Yandex-Music-UnCensored-Core

Общий исходник мода для всех версий **Яндекс Музыка UnCensored**. Мод правится один раз здесь, а затем копируется в каждую версию:

| Версия | Что получает отсюда |
|---|---|
| [macOS](https://github.com/Mag1c3R/Yandex-Music-UnCensored-macOS) | весь десктопный мод (`payload/`) |
| [Windows](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Windows) | весь десктопный мод (`payload/`) |
| [Android](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Android) | исходники страницы и сервис каталога (`mod/renderer/source`, `mod/service`); сенсорная оболочка — своя |
| [YaMUC](https://github.com/Mag1c3R/YaMUC) | сервис каталога (`mod/service`); клиент на Kotlin — свой |
| [Расширение](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Extension) | Атмосфера, визуализации и ядро каталога; окно, поиск и обновление — свои |

Кто что получает, описано в [`targets.json`](targets.json).

## Как поменять мод

1. Правка и коммит здесь, в `payload/`.
2. Копирование в нужную версию:
   ```bash
   node tools/sync.mjs apply windows ../Yandex-Music-UnCensored-Windows
   ```
   Скрипт копирует файлы и записывает в версию `core.lock` — коммит Core, с которого она собрана.
3. Коммит и выпуск в самой версии.

В каждой версии CI сверяет её копию с Core по `core.lock` (`node tools/sync.mjs check <версия> .`). Если файл мода поправили только в одной версии, проверка падает и показывает, что именно разошлось.

## Недоступные треки как обычные

`payload/renderer/source/restore.js` работает на странице Яндекс Музыки. Он трогает только треки, которые мод может проиграть, то есть есть в каталоге:

- такие треки больше не серые и без пометки о блокировке;
- замаскированные Яндексом названия («так по\*\*\*») показываются полностью;
- обложки берутся только с собственного сервера картинок Яндекса;
- треки, вырезанные из альбомов и со страниц артистов, возвращаются на свои места;
- в поиск сайта добавляются треки из базы мода, которые Яндекс из поиска убрал. Запрос сайта уходит в поиск по базе через мост мода, обратно приходят только ID.

Скрипт правит ответы `api.music.yandex.*` по пути на страницу, а данные, которые уже на странице, — прямо в хранилище сайта. Названия, обложки и места вставки сервис каталога берёт из `list_v2.json` [fcensor-data/FkCensorData](https://github.com/fcensor-data/FkCensorData).

Подход и формат данных взяты из [FckCensor](https://github.com/Hazzz895/FckCensor) автора [Hazzz895](https://github.com/Hazzz895) (лицензия MIT).

## Авторство

Мод создал [Iakovyt](https://github.com/Iakovyt) (Yandex-Music-UnCensored). Здесь собраны его исходники с доработками порта: дизайн в стиле Яндекса, плавная смена фона Атмосферы, собственная база треков [Yandex-Music-UnCensored-Data](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Data) и самообновление.
