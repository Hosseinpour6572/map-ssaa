FROM nginx:latest

# پاک کردن کانفیگ پیش‌فرض
RUN rm /etc/nginx/conf.d/default.conf

# کانفیگ ساده برای SPA
COPY nginx.conf /etc/nginx/conf.d/

# کپی کل پروژه
COPY . /usr/share/nginx/html

EXPOSE 80
