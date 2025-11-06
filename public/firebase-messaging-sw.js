importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCyF-9ZEh1HvZiMPdgvA0f1gNJdndFZahE",
  authDomain: "finder-halal-europe.firebaseapp.com",
  projectId: "finder-halal-europe",
  storageBucket: "finder-halal-europe.firebasestorage.app",
  messagingSenderId: "1043193191537",
  appId: "1:1043193191537:web:59768599d04cdd7c5c4fd0",
  measurementId: "G-RWVDST59BG"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  const title = payload.notification.title;
  const options = {
    body: payload.notification.body,
    icon: '/favicon.ico'
  };

  self.registration.showNotification(title, options);
});
