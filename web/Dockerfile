
FROM php:8.3-apache

# Install PostgreSQL development library
RUN apt-get update && apt-get install -y libpq-dev \
    && docker-php-ext-install pdo_pgsql \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Enable Apache modules
RUN a2enmod rewrite headers

# Copy application files
COPY public/ /var/www/html/

RUN chown -R www-data:www-data /var/www/html
