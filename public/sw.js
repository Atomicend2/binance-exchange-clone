"use strict";

/*
 * Cache only the public application shell.
 * Account data and administration API responses are never cached.
 */
const CACHE_NAME = "binance-shell-v2";
const SHELL_FILES = [
 "/",
 "/index.html",
 "/style.css",
 "/app.js",
 "/icon.svg",
 "/manifest.json"
];

self.addEventListener("install", (event) => {
 event.waitUntil(
 caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
 );
 self.skipWaiting();
});

self.addEventListener("activate", (event) => {
 event.waitUntil(
 caches.keys().then((keys) => {
 return Promise.all(
 keys
.filter((key) => key !== CACHE_NAME)
.map((key) => caches.delete(key))
 );
 })
 );
 self.clients.claim();
});

self.addEventListener("fetch", (event) => {
 const request = event.request;
 const url = new URL(request.url);

 if (request.method !== "GET" || url.origin !== self.location.origin) {
 return;
 }

 if (url.pathname.startsWith("/api/")) {
 return;
 }

 event.respondWith(
 fetch(request)
.then((response) => {
 if (response.ok) {
 const copy = response.clone();
 caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
 }
 return response;
 })
.catch(async () => {
 const cached = await caches.match(request);
 return cached || caches.match("/index.html");
 })
 );
});