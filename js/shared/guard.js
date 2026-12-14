import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { auth } from "../libs/firebase.js";

export async function requireLogin(onReady) {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    window.location.replace("signin.html");
    return;
  }

  onReady(user);
}

export function redirectIfLogged(target) {
  return onAuthStateChanged(auth, (user) => {
    if (user) window.location.replace(target);
  });
}