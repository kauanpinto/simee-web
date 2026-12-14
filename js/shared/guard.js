import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { auth } from "../libs/firebase.js";

export function requireLogin(onReady) {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace("index.html");
      return;
    }

    onReady(user);
  });
}

export function redirectIfLogged(target) {
  return onAuthStateChanged(auth, (user) => {
    if (user) window.location.replace(target);
  });
}
