// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAoWJqo_6_TG-qYMRu12-DFFb5x-suUXmg",
  authDomain: "planease-30fe6.firebaseapp.com",
  projectId: "planease-30fe6",
  storageBucket: "planease-30fe6.appspot.com",
  messagingSenderId: "605938543078",
  appId: "1:605938543078:web:57fcb3f854156e422b8e27"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {  
  const notificationTitle = payload.data?.title || 'New Notification';
  const notificationOptions = {
    body: payload.data?.body || '',
    icon: '/favicon-32x32.png',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});