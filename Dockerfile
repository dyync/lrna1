FROM php:8.0-apache

# Installiere notwendige PHP-Erweiterungen
RUN docker-php-ext-install mysqli pdo pdo_mysql

# Apache-Modul mod_rewrite aktivieren
RUN a2enmod rewrite

# SSL vollständig deaktivieren
RUN a2dismod ssl
RUN a2dissite default-ssl

# Kopiere Apache-Konfiguration
COPY apache-config/000-default.conf /etc/apache2/sites-available/000-default.conf

# Kopiere den Anwendungscode in das Standardverzeichnis des Apache-Servers
COPY . /var/www/html/

# Setze das Arbeitsverzeichnis
WORKDIR /var/www/html/