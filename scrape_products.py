import os
import json
import requests
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
import time

def scrape_products(base_url, max_pages=3):
    products = []

    for page in range(1, max_pages + 1):
        if page == 1:
            url = base_url
        else:
            url = f"{base_url}?pag={page}"

        # Configurar el webdriver
        options = webdriver.ChromeOptions()
        options.add_argument('--headless')  # Ejecutar en modo headless
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')

        driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()), options=options)

        try:
            driver.get(url)
            # Esperar a que la página cargue
            WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "body"))
            )
            time.sleep(2)  # Esperar un poco más por si hay JS

            # Obtener el HTML
            html = driver.page_source
            soup = BeautifulSoup(html, 'html.parser')

            # Asumir que los productos están en elementos con clase 'prod_element'
            product_elements = soup.find_all('div', class_='prod_element')

            for elem in product_elements:
                name = elem.get('data-product-title', '').strip()

                price_elems = elem.find_all('h6', class_='text-center my-1 font-weight-bold text-uppercase')
                if len(price_elems) > 1:
                    price = price_elems[1].text.strip()
                else:
                    price = 'Sin precio'

                img_url = elem.get('data-product-img', '')

                # Get detail URL
                a_tag = elem.find('a')
                detail_url = a_tag['href'] if a_tag else ''
                if detail_url.startswith('/'):
                    detail_url = 'https://smartnovapharmaceutical.com' + detail_url

                # Descripción no disponible en la lista, dejar vacía por ahora
                description = ''

                if name:
                    products.append({
                        'name': name,
                        'description': description,
                        'price': price,
                        'image': img_url,
                        'detail_url': detail_url
                    })

        finally:
            driver.quit()

    # Now scrape descriptions from detail pages
    for product in products:
        if product['detail_url']:
            try:
                response = requests.get(product['detail_url'])
                if response.status_code == 200:
                    soup = BeautifulSoup(response.content, 'html.parser')

                    # Try to find description in JSON-LD
                    json_ld = soup.find('script', type='application/ld+json')
                    if json_ld:
                        try:
                            data = json.loads(json_ld.string)
                            if 'description' in data:
                                desc_html = data['description']
                                # Remove HTML tags
                                desc_soup = BeautifulSoup(desc_html, 'html.parser')
                                product['description'] = desc_soup.get_text(strip=True)
                        except:
                            pass

                    if not product.get('description'):
                        # Fallback
                        product['description'] = 'Descripción no disponible'

            except Exception as e:
                print(f"Error scraping description for {product['name']}: {e}")
                product['description'] = 'Descripción no disponible'

    # Descargar imágenes
    images_dir = 'public/images'
    os.makedirs(images_dir, exist_ok=True)

    for i, product in enumerate(products):
        if product['image']:
            try:
                response = requests.get(product['image'])
                if response.status_code == 200:
                    ext = product['image'].split('.')[-1].split('?')[0]  # Remove query params
                    filename = f"product_{i}.{ext}"
                    with open(os.path.join(images_dir, filename), 'wb') as f:
                        f.write(response.content)
                    product['image'] = f"/images/{filename}"
            except Exception as e:
                print(f"Error descargando imagen {product['image']}: {e}")

    return products

if __name__ == "__main__":
    base_url = "https://smartnovapharmaceutical.com/tienda/producto/listado/"
    products = scrape_products(base_url, max_pages=3)

    # Guardar en JSON
    with open('products.json', 'w', encoding='utf-8') as f:
        json.dump(products, f, ensure_ascii=False, indent=4)

    print(f"Scraped {len(products)} products. Data saved to products.json")