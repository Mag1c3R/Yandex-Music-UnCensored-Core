# Yandex-Music-UnCensored-Core

Общий исходник мода для всех версий **Яндекс Музыка UnCensored**. Мод правится один раз здесь, а затем копируется в каждую версию:

| Версия | Что получает отсюда |
|---|---|
| [macOS](https://github.com/Mag1c3R/Yandex-Music-UnCensored-macOS) | весь десктопный мод (`payload/`) |
| [Windows](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Windows) | весь десктопный мод (`payload/`) |
| [Android](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Android) | исходники страницы и сервис каталога (`mod/renderer/source`, `mod/service`); сенсорная оболочка — своя |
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

## Авторство

Мод создал [Iakovyt](https://github.com/Iakovyt) (Yandex-Music-UnCensored). Здесь собраны его исходники с доработками порта: дизайн в стиле Яндекса, плавная смена фона Атмосферы, собственная база треков [Yandex-Music-UnCensored-Data](https://github.com/Mag1c3R/Yandex-Music-UnCensored-Data) и самообновление.
