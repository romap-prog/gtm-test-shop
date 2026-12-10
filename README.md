# STRIDE — тестовый ecommerce-сайт для практики GTM

Статический сайт (HTML/CSS/JS, без сборки) с вымышленным брендом STRIDE: 12 товаров, 3 категории, поиск, корзина, чекаут, страница заказа.
Каждая страница пушит данные в `dataLayer` в формате GA4 ecommerce, поэтому на нём можно отработать все теги RTB House.

## Запуск на GitHub Pages
1. Создай репозиторий, залей все файлы из этой папки в корень.
2. Settings → Pages → Source: Deploy from a branch → `main` / `(root)`.
3. Через минуту сайт будет на `https://<логин>.github.io/<репозиторий>/`.
4. Создай контейнер GTM (тип Web) и вставь его ID в `js/config.js`: `window.GTM_ID = 'GTM-XXXXXXX';`
5. В GTM нажми Preview и введи URL сайта.

Локально: `python3 -m http.server 8000` в этой папке, затем `http://localhost:8000`.

Внизу слева на каждой странице есть кнопка **dataLayer (N)** — там видны все push-и без открытия консоли.

## Страницы и теги RTB House

| Тег RTB | Страница | Как поймать | Данные |
|---|---|---|---|
| main tag | все | Trigger: All Pages | — |
| home page | `index.html` | `page_type` = `home` | — |
| product category | `category.html?cat=shoes` | `page_type` = `category` | `category_id`, `category_name`, `product_ids` |
| listing (поиск) | `search.html?q=shoe` | `page_type` = `listing` | `search_term`, `results_count`, `product_ids` |
| offer page | `product.html?id=SH-1001` | `page_type` = `product` | `product_id`, `product_name`, `product_price`, `product_category` |
| basket add | кнопка «Add to basket» на любой странице | Custom Event `add_to_cart` | `ecommerce.items[]`, `ecommerce.value` |
| basket status | `cart.html` | Custom Event `view_cart` или `page_type` = `basket` | `ecommerce.items[]`, `basket_items`, `basket_status` |
| start order | `checkout.html` | Custom Event `begin_checkout` или `page_type` = `checkout` | `ecommerce.items[]`, `ecommerce.value` |
| order (conversion) | `thank-you.html` | Custom Event `purchase` | `ecommerce.transaction_id`, `value`, `tax`, `shipping`, `items[]` |

Page-level данные (`page_type`, `currency`, `cart_count`, `cart_value` и поля страницы) попадают в dataLayer до загрузки GTM, поэтому их можно использовать даже в триггере Page View.

## Идеи для практики
- Создай Data Layer Variables: `page_type`, `product_id`, `product_ids`, `ecommerce.items`, `ecommerce.transaction_id`.
- Сделай Click-триггер по CSS-селектору `.js-add-to-cart` и сравни его с событием `add_to_cart`.
- Достань данные без dataLayer: DOM Element variable (`#product-name`, `#order-id`).
- Напиши Custom JavaScript Variable, превращающую `ecommerce.items` в массив id.
- Ограничь тег conversion страницей thank-you и продумай защиту от дублей (перезагрузка страницы повторно пушит `purchase`).
- Сломай что-нибудь в `app.js` (имя события) и найди причину в Preview.

## Структура
Страницы `index / category / search / product / cart / checkout / thank-you .html` задают `window.PAGE.type`.
`js/data.js` — каталог, `js/cart.js` — корзина (localStorage), `js/gtm.js` — dataLayer, загрузка GTM и дебаг-панель, `js/app.js` — отрисовка и события.
