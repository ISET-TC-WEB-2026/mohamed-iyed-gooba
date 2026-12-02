
document.addEventListener('DOMContentLoaded', function () {

  /* ---------- 1. Données ---------- */
  const produits = [];
  produits.push({ id: 1, nom: 'Suspension Aura', cat: 'Plafond', prix: 189.9, photo: 'pen1.jpg', desc: 'Suspension en métal doré, lumière chaude et diffuse.' });
  produits.push({ id: 2, nom: 'Plafonnier Lune', cat: 'Plafond', prix: 129, photo: 'orb.jpg', desc: 'Plafonnier rond en verre opalin, idéal pour le salon.' });
  produits.push({ id: 3, nom: 'Lampadaire Arc', cat: 'Sol', prix: 249, photo: 'floor-wood.jpg', desc: 'Grand lampadaire arqué avec base en marbre.' });
  produits.push({ id: 4, nom: 'Lampe Totem', cat: 'Sol', prix: 159.5, photo: 'sculpt1.jpg', desc: 'Lampe de sol en bois, abat-jour en lin.' });
  produits.push({ id: 5, nom: 'Liseuse Flex', cat: 'Lecture', prix: 59, photo: 'reading.jpg', desc: 'Lampe à bras flexible et LED réglable.' });
  produits.push({ id: 6, nom: 'Lampe Studio', cat: 'Lecture', prix: 79.9, photo: 'floor-rgb.jpg', desc: 'Lampe de bureau orientable, 3 intensités.' });
  produits.push({ id: 7, nom: 'Veilleuse Nuage', cat: 'Chambre', prix: 35, photo: 'star.jpg', desc: 'Veilleuse douce en silicone, parfaite pour la chambre.' });
  produits.push({ id: 8, nom: 'Lampe de chevet Bulle', cat: 'Chambre', prix: 69, photo: 'bedside-gold.jpg', desc: 'Lampe de chevet en verre soufflé.' });
  produits.push({ id: 9, nom: 'Applique Ligne', cat: 'Mur', prix: 99, photo: 'bth.jpg', desc: 'Applique murale minimaliste en aluminium noir.' });
  produits.push({ id: 10, nom: 'Applique Soleil', cat: 'Mur', prix: 115.5, photo: '03.jpg', desc: 'Applique en forme de soleil, effet décoratif.' });

  const SEUIL_GRATUIT = 300;   // livraison standard offerte dès 300 TND
  const FRAIS_STANDARD = 7;    // TND
  const FRAIS_EXPRESS = 15;    // TND

  /* ---------- 2. Outils généraux ---------- */
  function lire(cle, defaut) {
    const brut = localStorage.getItem(cle);
    if (brut === null) {
      return defaut;
    }
    return JSON.parse(brut);
  }

  function ecrire(cle, valeur) {
    localStorage.setItem(cle, JSON.stringify(valeur));
  }

  function arrondi(n) {
    return Math.round(n * 100) / 100;
  }

  function prixTexte(n) {
    return arrondi(n) + ' TND';
  }

  // Lit un paramètre d'URL (ex : produit.html?id=3)
  function parametre(nom) {
    const morceaux = location.search.substring(1).split('&');
    let resultat = '';
    morceaux.forEach(function (m) {
      const paire = m.split('=');
      if (paire[0] === nom) {
        resultat = decodeURIComponent(paire[1] || '');
      }
    });
    return resultat;
  }

  function trouver(id) {
    return produits.filter(function (p) { return p.id === id; })[0];
  }

  function creer(balise, texte, classe) {
    const el = document.createElement(balise);
    if (texte) {
      el.textContent = texte;
    }
    if (classe) {
      el.classList.add(classe);
    }
    return el;
  }

  function creerPhoto(chemin, nom) {
    const photo = document.createElement('img');
    photo.setAttribute('src', 'images/' + chemin);
    photo.setAttribute('alt', nom);
    return photo;
  }

  /* ---------- 3. Session (utilisateur connecté) ---------- */
  // La déconnexion se fait avant la construction de l'en-tête
  if (location.pathname.indexOf('logout.html') !== -1) {
    localStorage.removeItem('session');
  }

  function utilisateurCourant() {
    const email = lire('session', '');
    const users = lire('users', []);
    return users.filter(function (u) { return u.email === email; })[0];
  }

  /* ---------- 4. Panier ---------- */
  function lirePanier() {
    const panier = lire('panier', []);
    if (panier.length !== undefined) {
      return panier;
    }
    const panierConverti = [];
    produits.forEach(function (p) {
      const qte = parseFloat(panier[p.id]);
      if (!isNaN(qte) && qte > 0) {
        panierConverti.push({ id: p.id, qte: qte });
      }
    });
    ecrire('panier', panierConverti);
    return panierConverti;
  }

  function nombreArticles() {
    let total = 0;
    lirePanier().forEach(function (l) { total += l.qte; });
    return total;
  }

  function ajouterAuPanier(id) {
    const panier = lirePanier();
    const existante = panier.filter(function (l) { return l.id === id; })[0];
    if (existante) {
      existante.qte = existante.qte + 1;
    } else {
      panier.push({ id: id, qte: 1 });
    }
    ecrire('panier', panier);
    majCompteur();
  }

  function sousTotal() {
    let total = 0;
    lirePanier().forEach(function (l) {
      const p = trouver(l.id);
      if (p) {
        total += p.prix * l.qte;
      }
    });
    return arrondi(total);
  }

  function fraisLivraison(st, mode) {
    if (mode === 'express') {
      return FRAIS_EXPRESS;
    }
    if (st >= SEUIL_GRATUIT || st === 0) {
      return 0;
    }
    return FRAIS_STANDARD;
  }

  function majCompteur() {
    const badge = document.getElementById('compteur');
    if (badge) {
      badge.textContent = nombreArticles();
    }
  }

  /* ---------- 5. Menu statique de la page ---------- */
  const menuLogin = document.getElementById('nav-login');
  const menuLogout = document.getElementById('nav-logout');
  const menuBonjour = document.getElementById('nav-bonjour');
  const menuPrenom = document.getElementById('nav-prenom');
  const user = utilisateurCourant();
  if (menuLogin && menuLogout && menuBonjour && menuPrenom && user) {
    menuLogin.hidden = true;
    menuLogout.hidden = false;
    menuBonjour.hidden = false;
    menuPrenom.textContent = user.prenom;
  }

  /* ---------- 6. Boutons d'ajout au panier ---------- */
  document.querySelectorAll('.ajouter-panier').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      ajouterAuPanier(parseFloat(bouton.getAttribute('data-id')));
      bouton.textContent = 'Ajouté au panier ✔';
    });
  });

  /* ---------- 7. Catalogue HTML ---------- */
  const grille = document.getElementById('grille');
  const champRecherche = document.getElementById('q');
  const selectCat = document.getElementById('cat');

  if (grille && champRecherche && selectCat) {
    selectCat.value = parametre('cat');
    const cartes = grille.querySelectorAll('.carte');

    function afficherCatalogue() {
      const texte = champRecherche.value.trim().toLowerCase();
      const cat = selectCat.value;
      let visibles = 0;
      cartes.forEach(function (carte) {
        const nom = carte.querySelector('h3').textContent.toLowerCase();
        const categorie = carte.querySelector('.cat').textContent;
        carte.hidden = !(nom.indexOf(texte) !== -1 && (cat === '' || categorie === cat));
        if (!carte.hidden) {
          visibles = visibles + 1;
        }
      });
      document.getElementById('aucun-resultat').hidden = visibles !== 0;
    }

    champRecherche.addEventListener('change', afficherCatalogue);
    champRecherche.addEventListener('blur', afficherCatalogue);
    selectCat.addEventListener('change', afficherCatalogue);
    afficherCatalogue();
  }

  /* ---------- 9. Fiche produit ---------- */
  const fiche = document.getElementById('fiche');

  if (fiche) {
    const p = trouver(parseFloat(parametre('id')));
    if (!p) {
      fiche.appendChild(creer('p', 'Produit introuvable.', 'intro'));
      const retour = creer('a', 'Retour au catalogue', 'btn');
      retour.setAttribute('href', 'catalogue.html');
      fiche.appendChild(retour);
    } else {
      document.title = p.nom + ' – Gooba Shop';
      fiche.appendChild(creerPhoto(p.photo, p.nom));
      fiche.appendChild(creer('h1', p.nom));
      fiche.appendChild(creer('p', 'Catégorie : ' + p.cat, 'cat'));
      fiche.appendChild(creer('p', p.desc));
      fiche.appendChild(creer('p', prixTexte(p.prix), 'prix'));

      const message = creer('p', '', 'intro');
      const bouton = creer('button', 'Ajouter au panier', 'btn');
      bouton.addEventListener('click', function () {
        ajouterAuPanier(p.id);
        bouton.textContent = 'Ajouté au panier ✔';
        message.textContent = p.nom + ' a été ajouté au panier.';
      });
      fiche.appendChild(bouton);
      fiche.appendChild(message);
    }
  }

  /* ---------- 10. Panier ---------- */
  const lignes = document.getElementById('lignes');

  if (lignes) {
    function afficherPanier() {
      lignes.innerHTML = '';
      const panier = lirePanier();

      if (panier.length === 0) {
        const tr = document.createElement('tr');
        const td = creer('td', 'Votre panier est vide.');
        td.setAttribute('colspan', '5');
        tr.appendChild(td);
        lignes.appendChild(tr);
      }

      panier.forEach(function (l) {
        const p = trouver(l.id);
        if (!p) {
          return;
        }
        const tr = document.createElement('tr');
        const tdProduit = document.createElement('td');
        tdProduit.appendChild(creerPhoto(p.photo, p.nom));
        tdProduit.appendChild(document.createTextNode(' ' + p.nom));
        tr.appendChild(tdProduit);
        tr.appendChild(creer('td', prixTexte(p.prix)));

        const tdQte = document.createElement('td');
        const champ = document.createElement('input');
        champ.setAttribute('type', 'number');
        champ.setAttribute('min', '1');
        champ.setAttribute('aria-label', 'Quantité de ' + p.nom);
        champ.value = l.qte;
        champ.addEventListener('change', function () {
          let q = Math.round(parseFloat(champ.value));
          if (isNaN(q) || q < 1) {
            q = 1;
          }
          const maj = lirePanier();
          maj.forEach(function (x) {
            if (x.id === l.id) {
              x.qte = q;
            }
          });
          ecrire('panier', maj);
          majCompteur();
          afficherPanier();
        });
        tdQte.appendChild(champ);
        tr.appendChild(tdQte);

        tr.appendChild(creer('td', prixTexte(p.prix * l.qte)));

        const tdSup = document.createElement('td');
        const sup = creer('button', 'Supprimer');
        sup.addEventListener('click', function () {
          const reste = lirePanier().filter(function (x) { return x.id !== l.id; });
          ecrire('panier', reste);
          majCompteur();
          afficherPanier();
        });
        tdSup.appendChild(sup);
        tr.appendChild(tdSup);

        lignes.appendChild(tr);
      });

      const st = sousTotal();
      const lv = fraisLivraison(st, 'standard');
      document.getElementById('st').textContent = prixTexte(st);
      document.getElementById('lv').textContent = lv === 0 ? 'Offerte' : prixTexte(lv);
      document.getElementById('total').textContent = prixTexte(st + lv);
    }
    afficherPanier();
  }

  /* ---------- 11. Commande ---------- */
  const formCmd = document.getElementById('cmd');

  if (formCmd) {
    const recap = document.getElementById('recap');
    // Pré-remplissage si l'utilisateur est connecté
    const user = utilisateurCourant();
    if (user) {
      formCmd.elements.nom.value = user.nom;
      formCmd.elements.prenom.value = user.prenom;
      formCmd.elements.email.value = user.email;
    }

    function majRecap() {
      const st = sousTotal();
      const mode = formCmd.elements.livraison.value;
      const lv = fraisLivraison(st, mode);
      recap.textContent = nombreArticles() + ' article(s) – Sous-total : ' + prixTexte(st) +
        ' – Livraison : ' + (lv === 0 ? 'offerte' : prixTexte(lv)) +
        ' – Total : ' + prixTexte(st + lv);
    }
    majRecap();
    formCmd.addEventListener('change', majRecap);

    formCmd.addEventListener('submit', function (e) {
      e.preventDefault();

      if (nombreArticles() === 0) {
        recap.textContent = 'Votre panier est vide : ajoutez un produit avant de commander.';
        return;
      }
      const st = sousTotal();
      const mode = formCmd.elements.livraison.value;
      const lv = fraisLivraison(st, mode);

      const commande = {
        numero: 'CMD-' + new Date().getTime(),
        date: new Date().toLocaleDateString('fr-FR'),
        client: formCmd.elements.prenom.value.trim() + ' ' + formCmd.elements.nom.value.trim(),
        email: formCmd.elements.email.value.trim(),
        adresse: formCmd.elements.adr.value.trim(),
        livraison: mode,
        paiement: formCmd.elements.paiement.value,
        total: arrondi(st + lv)
      };
      const commandes = lire('commandes', []);
      commandes.push(commande);
      ecrire('commandes', commandes);
      ecrire('panier', []);
      majCompteur();

      const main = document.querySelector('main');
      main.innerHTML = '';
      main.appendChild(creer('h1', 'Merci pour votre commande !'));
      main.appendChild(creer('p', 'Numéro : ' + commande.numero, 'intro'));
      main.appendChild(creer('p', 'Total payé : ' + prixTexte(commande.total) +
        (commande.paiement === 'livraison' ? ' (à la livraison)' : ''), 'intro'));
      main.appendChild(creer('p', 'Livraison ' + commande.livraison + ' à : ' + commande.adresse, 'intro'));
      const retour = creer('a', "Retour à l'accueil", 'btn');
      retour.setAttribute('href', 'index.html');
      main.appendChild(retour);
    });
  }

  /* ---------- 12. Connexion / inscription ---------- */
  const formLogin = document.getElementById('login');
  const formSignup = document.getElementById('signup');

  if (formLogin && formSignup) {
    const titre = document.getElementById('titre');
    const bascule = document.getElementById('bascule');
    const e1 = document.getElementById('e1');
    const e2 = document.getElementById('e2');
    bascule.addEventListener('click', function (e) {
      e.preventDefault();
      const versInscription = formSignup.hidden;
      formSignup.hidden = !versInscription;
      formLogin.hidden = versInscription;
      titre.textContent = versInscription ? 'Créer un compte' : 'Connexion';
      bascule.textContent = versInscription ? 'Déjà un compte ? Se connecter' : 'Pas de compte ? Créer un compte';
      e1.textContent = '';
      e2.textContent = '';
    });

    formLogin.addEventListener('submit', function (e) {
      e.preventDefault();
      e1.textContent = '';
      const email = formLogin.elements.email.value.trim().toLowerCase();
      const mdp = formLogin.elements.mdp.value;
      const trouve = lire('users', []).filter(function (u) {
        return u.email === email && u.mdp === mdp;
      })[0];
      if (!trouve) {
        e1.textContent = 'E-mail ou mot de passe incorrect.';
        return;
      }
      ecrire('session', trouve.email);
      location.href = 'index.html';
    });

    formSignup.addEventListener('submit', function (e) {
      e.preventDefault();
      e2.textContent = '';
      const email = formSignup.elements.email.value.trim().toLowerCase();
      const users = lire('users', []);
      const existe = users.filter(function (u) { return u.email === email; }).length > 0;
      if (existe) {
        e2.textContent = 'Un compte existe déjà avec cet e-mail.';
        return;
      }
      users.push({
        prenom: formSignup.elements.prenom.value.trim(),
        nom: formSignup.elements.nom.value.trim(),
        email: email,
        mdp: formSignup.elements.mdp.value
      });
      ecrire('users', users);
      ecrire('session', email);
      location.href = 'index.html';
    });
  }
});
