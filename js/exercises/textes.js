// Textes de la lecture flash. Chaque question : [question, bonne réponse, mauvaise, mauvaise]
// (l'ordre des réponses est mélangé à l'affichage). Apostrophe typographique ’ partout ;
// \u00a0 (espace insécable) entre des mots à afficher ensemble.
export const TEXTS = [
  {
    id: 'phare',
    title: 'Le gardien du phare',
    text: `Depuis vingt ans, Joseph vit seul dans le phare de l’île aux Mouettes. Chaque soir, il monte
      les cent douze marches de l’escalier pour vérifier la grande lampe. Une nuit de novembre, une
      violente tempête éclate. Le vent souffle si fort que l’électricité se coupe d’un coup. Joseph sait
      qu’un bateau de pêche doit rentrer au port avant minuit. Sans lumière, l’équipage risque de se
      briser sur les rochers. Il descend chercher le vieux groupe électrogène, rangé au fond de la
      réserve depuis des années. Le moteur tousse trois fois, puis démarre enfin. La lampe se rallume
      juste au moment où le bateau apparaît entre les vagues. Le lendemain matin, le capitaine vient
      frapper à sa porte avec un panier de poissons. Joseph le remercie, mais il avoue qu’il
      préférerait recevoir des journaux : sur son île, les nouvelles arrivent toujours avec une
      semaine de retard.`,
    questions: [
      ['Pourquoi la lampe du phare s’éteint-elle ?', 'La tempête a coupé l’électricité', 'Joseph s’est endormi', 'L’ampoule était trop vieille'],
      ['Comment Joseph rallume-t-il la lampe ?', 'Avec un vieux groupe électrogène', 'Avec des bougies', 'Avec la batterie du bateau'],
      ['Que préférerait recevoir Joseph ?', 'Des journaux', 'Du poisson frais', 'Une radio neuve'],
    ],
  },
  {
    id: 'train',
    title: 'Le train de 7 h 42',
    text: `Léa prend le train de 7\u00a0h\u00a042 tous les matins pour aller travailler à Lyon. Ce lundi,
      son réveil ne sonne pas. Elle se lève en retard, attrape une pomme et court jusqu’à la gare. Sur
      le quai, elle voit les portes se fermer devant elle. Le train suivant ne part que quarante
      minutes plus tard. Agacée, elle s’assoit sur un banc et sort son livre. Un homme s’installe à
      côté d’elle et sourit en voyant la couverture : c’est lui qui l’a écrit. Il s’appelle Paul et
      vient présenter son roman dans une librairie de la ville. Ils discutent si longtemps que Léa
      manque presque le train suivant. En arrivant au bureau, elle explique son retard à sa cheffe,
      qui éclate de rire. Celle-ci a lu le même roman pendant ses vacances et rêve de le faire
      dédicacer.`,
    questions: [
      ['Pourquoi Léa rate-t-elle son train ?', 'Son réveil n’a pas sonné', 'Elle s’est trompée de quai', 'Le train est parti en avance'],
      ['Qui est l’homme assis à côté d’elle ?', 'L’auteur de son livre', 'Le chef de gare', 'Un collègue de bureau'],
      ['Combien de temps doit-elle attendre le train suivant ?', 'Quarante minutes', 'Vingt minutes', 'Une heure'],
    ],
  },
  {
    id: 'boulangerie',
    title: 'La boulangerie',
    text: `Malik tient une petite boulangerie au coin de la rue des Lilas. Un mardi, son livreur
      l’appelle à six heures du matin : le camion est en panne et la farine n’arrivera pas avant midi.
      Il ne reste qu’un demi-sac de farine dans la réserve. Malik regarde autour de lui et trouve des
      flocons d’avoine, du miel et un paquet de noix. Il décide de tout mélanger pour inventer un pain
      qu’il n’a jamais fait. Ses premiers clients sont surpris de ne pas trouver leur baguette
      habituelle. Une vieille dame goûte quand même le nouveau pain et en reprend deux tranches. À dix
      heures, il n’en reste plus une miette. Depuis ce jour, Malik prépare ce pain chaque mardi. Il l’a
      appelé « le pain de la panne », et les habitants du quartier font la queue pour en avoir.`,
    questions: [
      ['Pourquoi la farine n’arrive-t-elle pas ?', 'Le camion du livreur est en panne', 'Le moulin est fermé', 'Malik a oublié de la commander'],
      ['Que met Malik dans son nouveau pain ?', 'De l’avoine, du miel et des noix', 'Du chocolat et des raisins', 'Des olives et du romarin'],
      ['Quel jour Malik prépare-t-il ce pain désormais ?', 'Le mardi', 'Le samedi', 'Le lundi'],
    ],
  },
  {
    id: 'chat',
    title: 'Biscuit a disparu',
    text: `Un samedi matin, madame Ferreira frappe chez Hugo, son voisin du troisième étage. Son chat
      Biscuit a disparu depuis la veille. Elle a déjà fouillé la cave, le jardin et même le local à
      vélos, sans succès. Hugo propose de l’aider. Ils impriment des affiches avec une photo du chat
      roux et les collent chez les commerçants. L’après-midi, la boulangère appelle : un chat roux
      dort dans sa vitrine, au milieu des croissants. Ils courent sur place, mais ce n’est pas Biscuit,
      c’est le chat du fleuriste. Déçu, Hugo rentre chez lui et ouvre son placard pour prendre un pull.
      Biscuit est là, roulé en boule sur une pile de vêtements. Il s’était glissé dans l’appartement la
      veille, pendant qu’Hugo rangeait ses courses, et il avait dormi tranquillement toute la journée.`,
    questions: [
      ['Où Biscuit était-il caché ?', 'Dans le placard d’Hugo', 'Dans la vitrine de la boulangère', 'Dans la cave'],
      ['À qui est le chat trouvé dans la vitrine ?', 'Au fleuriste', 'À la boulangère', 'À madame Ferreira'],
      ['Comment Biscuit est-il entré chez Hugo ?', 'Pendant qu’Hugo rangeait ses courses', 'Par une fenêtre ouverte', 'Caché dans un sac de linge'],
    ],
  },
  {
    id: 'brouillard',
    title: 'Le brouillard',
    text: `Nora et son frère Samuel partent marcher en montagne un dimanche d’octobre. Le ciel est bleu,
      et ils montent jusqu’au lac en deux heures. Après le pique-nique, un épais brouillard tombe d’un
      coup. Ils ne voient plus les panneaux, ni même le chemin à dix mètres devant eux. Samuel veut
      continuer tout droit, mais Nora se souvient d’un conseil de leur grand-père : quand on est perdu
      en montagne, il faut suivre l’eau qui descend. Ils retrouvent le petit torrent qui sort du lac et
      marchent le long de la rive. Une heure plus tard, ils entendent des cloches de vaches. Ils
      arrivent dans une ferme, où un berger leur offre du fromage et les ramène en voiture jusqu’au
      parking. Sur la route, Samuel promet qu’à l’avenir, il regardera toujours la météo avant de
      partir.`,
    questions: [
      ['Quel conseil Nora se rappelle-t-elle ?', 'Suivre l’eau qui descend', 'Rester sur place et attendre', 'Monter pour voir plus loin'],
      ['De qui vient ce conseil ?', 'De leur grand-père', 'D’un berger', 'D’un guide de montagne'],
      ['Comment rentrent-ils au parking ?', 'Un berger les ramène en voiture', 'Ils suivent la route à pied', 'Ils prennent un bus'],
    ],
  },
  {
    id: 'concert',
    title: 'La corde cassée',
    text: `Ce soir-là, Inès joue du violon pour la première fois devant une grande salle. Elle a répété
      le morceau tous les jours pendant six mois. Au milieu du concert, une corde casse avec un petit
      claquement sec. Le public retient son souffle. Inès hésite une seconde, puis décide de continuer
      avec les trois cordes qui restent. Elle doit changer la position de ses doigts à chaque note,
      sans aucune partition pour l’aider. Le chef d’orchestre la regarde, surpris, puis ralentit
      légèrement le tempo pour lui laisser le temps. À la fin du morceau, les spectateurs se lèvent pour
      applaudir. Dans les coulisses, son professeur lui dit qu’elle a mieux joué que lors de toutes les
      répétitions. Inès répond en riant que la peur l’a obligée à se concentrer comme jamais.`,
    questions: [
      ['Que se passe-t-il au milieu du concert ?', 'Une corde du violon casse', 'La lumière s’éteint', 'Inès oublie le morceau'],
      ['Comment réagit le chef d’orchestre ?', 'Il ralentit un peu le tempo', 'Il arrête l’orchestre', 'Il lui tend un autre violon'],
      ['Selon Inès, pourquoi a-t-elle si bien joué ?', 'La peur l’a forcée à se concentrer', 'Elle avait répété ce passage la veille', 'Le public l’encourageait'],
    ],
  },
  {
    id: 'carton',
    title: 'Le carton fragile',
    text: `Thomas déménage dans un nouvel appartement, au cinquième étage sans ascenseur. Ses amis sont
      venus l’aider, et chacun monte les cartons un par un dans l’escalier. Sur l’un d’eux, Thomas a
      écrit en grosses lettres rouges : « Fragile, vaisselle ». Tout le monde le porte avec mille
      précautions, en marchant lentement. Le soir, après avoir commandé des pizzas, Thomas ouvre enfin
      le carton. À l’intérieur, il n’y a aucune assiette, seulement de vieilles bandes dessinées. Il
      comprend qu’il s’est trompé d’étiquette en préparant ses affaires. La vaisselle, elle, se
      trouvait dans un carton marqué « Livres », que son ami Karim avait laissé tomber deux fois dans
      l’escalier. Contre toute attente, seule une tasse est cassée. Thomas décide de la garder sur une
      étagère, en souvenir de la journée.`,
    questions: [
      ['Que contenait le carton marqué « Fragile » ?', 'De vieilles bandes dessinées', 'De la vaisselle', 'Des verres à pied'],
      ['Qu’est-ce qui a été cassé ?', 'Une seule tasse', 'Toutes les assiettes', 'Rien du tout'],
      ['À quel étage se trouve le nouvel appartement ?', 'Au cinquième', 'Au deuxième', 'Au huitième'],
    ],
  },
  {
    id: 'lettre',
    title: 'La lettre oubliée',
    text: `En rangeant le grenier de sa grand-mère, Clara trouve un vieux dictionnaire couvert de
      poussière. Entre deux pages, une enveloppe jaunie est restée coincée. Elle date de 1974 et n’a
      jamais été ouverte. Clara reconnaît l’écriture de son grand-père, mort avant sa naissance. Elle
      hésite longtemps, puis descend la montrer à sa grand-mère. Celle-ci ouvre l’enveloppe d’une main
      tremblante. C’est une lettre dans laquelle son grand-père lui demande de l’épouser. Il l’avait
      glissée dans le dictionnaire avant de le lui prêter, en espérant qu’elle la trouverait. Mais elle
      ne l’avait jamais ouvert : elle demandait toujours le sens des mots à ses amies. Finalement, il
      avait fait sa demande un an plus tard, au milieu d’un bal de village. En repliant la lettre, sa
      grand-mère sourit et dit qu’elle aurait accepté dès la première fois.`,
    questions: [
      ['Où Clara trouve-t-elle l’enveloppe ?', 'Dans un vieux dictionnaire', 'Dans une boîte à bijoux', 'Sous un tapis du grenier'],
      ['Que contient la lettre ?', 'Une demande en mariage', 'Une invitation à un bal', 'Une lettre d’adieu'],
      ['Pourquoi la grand-mère n’a-t-elle jamais lu la lettre ?', 'Elle n’ouvrait jamais le dictionnaire', 'Elle avait perdu ses lunettes', 'Elle était fâchée contre lui'],
    ],
  },
  {
    id: 'potager',
    title: 'Les gardiens du potager',
    text: `Au printemps, Gaston plante vingt salades dans son potager. Une semaine plus tard, il découvre
      que la moitié ont été dévorées pendant la nuit. Les coupables laissent des traces brillantes sur
      les feuilles : ce sont des escargots. Gaston refuse d’utiliser des produits chimiques, car ses
      petits-enfants jouent souvent dans le jardin. Sa voisine lui conseille d’adopter deux canards,
      qui adorent manger les escargots. Gaston est d’abord sceptique, puis il accepte d’essayer. Les
      canards, qu’il appelle Pim et Pom, font très bien leur travail. Il y a juste un problème : ils
      aiment aussi les jeunes salades. Gaston construit alors une petite clôture autour de ses légumes.
      Désormais, les canards patrouillent dans les allées, et les salades poussent tranquillement de
      l’autre côté du grillage.`,
    questions: [
      ['Pourquoi Gaston refuse-t-il les produits chimiques ?', 'Ses petits-enfants jouent dans le jardin', 'Ils coûtent trop cher', 'Sa voisine le lui interdit'],
      ['Quel problème posent les canards ?', 'Ils mangent aussi les salades', 'Ils font trop de bruit la nuit', 'Ils s’échappent du jardin'],
      ['Combien de salades Gaston avait-il plantées ?', 'Vingt', 'Dix', 'Cinquante'],
    ],
  },
  {
    id: 'entretien',
    title: 'L’entretien',
    text: `Yasmine a rendez-vous à dix heures pour un entretien d’embauche dans une agence de voyages.
      Elle arrive en avance et commande un café dans le bar d’en face. En se levant, elle renverse la
      tasse sur sa chemise blanche. Il ne reste que quinze minutes. Elle court dans un magasin voisin et
      achète le seul haut à sa taille : un pull orange avec un grand perroquet brodé. Gênée, elle entre
      dans l’agence en s’excusant de sa tenue. La directrice éclate de rire et lui raconte qu’un jour,
      elle-même est arrivée à son propre mariage avec une seule chaussure. L’entretien se passe dans la
      bonne humeur, et Yasmine parle avec passion de ses voyages en Amérique du Sud. Une semaine plus
      tard, elle reçoit un appel : le poste est pour elle. Pour son premier jour, elle porte le pull au
      perroquet.`,
    questions: [
      ['Pourquoi Yasmine doit-elle changer de haut ?', 'Elle a renversé son café', 'Il s’est mis à pleuvoir', 'Sa chemise était déchirée'],
      ['Que représente le dessin sur le pull ?', 'Un perroquet', 'Un avion', 'Un palmier'],
      ['Que raconte la directrice ?', 'Elle est arrivée à son mariage avec une seule chaussure', 'Elle a raté son propre entretien', 'Elle a vécu en Amérique du Sud'],
    ],
  },
  {
    id: 'bibliotheque',
    title: 'Le livre en retard',
    text: `Un matin, la bibliothécaire d’un petit village reçoit un colis sans adresse d’expéditeur. À
      l’intérieur, elle trouve un livre de recettes emprunté en 1989, accompagné d’une lettre. Un
      certain Bernard y explique qu’il avait pris ce livre quand il était étudiant. Il voulait apprendre
      à cuisiner pour impressionner une jeune femme. Puis il avait déménagé à l’étranger et oublié de le
      rendre. Pour s’excuser de plus de trente ans de retard, il a joint un billet de cinquante euros.
      La bibliothécaire est touchée. Au lieu de garder l’argent pour l’amende, elle achète dix nouveaux
      livres de cuisine pour la bibliothèque. Elle affiche aussi la lettre de Bernard à l’entrée, à côté
      du vieux livre. À la fin de sa lettre, il précise que la jeune femme est devenue son épouse, mais
      que c’est elle qui cuisine.`,
    questions: [
      ['Pourquoi Bernard avait-il emprunté ce livre ?', 'Pour impressionner une jeune femme', 'Pour réussir un examen', 'Pour ouvrir un restaurant'],
      ['Que fait la bibliothécaire avec l’argent ?', 'Elle achète de nouveaux livres de cuisine', 'Elle le renvoie à Bernard', 'Elle le garde pour l’amende'],
      ['Qui cuisine aujourd’hui chez Bernard ?', 'Son épouse', 'Bernard lui-même', 'Leur fils'],
    ],
  },
  {
    id: 'velo',
    title: 'Le vélo rouge',
    text: `Pour ses sept ans, Jules reçoit un vélo rouge sans petites roues. Il a très envie d’apprendre,
      mais il tombe dès qu’il essaie de pédaler. Son père lui tient le porte-bagages et court derrière
      lui dans l’allée du parc. Après trois après-midi d’essais, Jules est découragé et veut rendre le
      vélo. Sa grande sœur Maya lui donne alors une astuce : ne pas regarder la roue avant, mais fixer
      un point loin devant, au bout du chemin. Le lendemain, Jules choisit un grand chêne comme repère.
      Il pédale en gardant les yeux sur l’arbre, et son père lâche discrètement le porte-bagages. Jules
      roule seul sur vingt mètres avant de s’en rendre compte. Il freine, se retourne et crie de joie.
      Le soir, il refuse de ranger le vélo dans le garage et veut le garder dans sa chambre.`,
    questions: [
      ['Quelle astuce Maya donne-t-elle à Jules ?', 'Fixer un point loin devant', 'Regarder la roue avant', 'Pédaler le plus vite possible'],
      ['Quel repère Jules choisit-il ?', 'Un grand chêne', 'Un lampadaire', 'Un banc du parc'],
      ['Que veut faire Jules le soir ?', 'Garder le vélo dans sa chambre', 'Rendre le vélo', 'Remettre les petites roues'],
    ],
  },
  {
    id: 'ascenseur',
    title: 'Coincés',
    text: `Un vendredi soir, six voisins se retrouvent coincés dans l’ascenseur de leur immeuble, entre le
      quatrième et le cinquième étage. Ils ne se connaissent presque pas, même s’ils habitent là depuis
      des années. Le réparateur annonce qu’il arrivera dans une heure. Pour passer le temps, Lucie, qui
      revient du marché, partage ses fraises. Monsieur Diallo raconte comment il a traversé l’Atlantique
      en voilier quand il avait vingt ans. Les jumelles du deuxième étage proposent un jeu de
      devinettes. Quand les portes s’ouvrent enfin, personne ne semble pressé de sortir. Ils décident
      d’organiser un repas dans la cour le dimanche suivant. Depuis, ce repas a lieu chaque mois, et
      Lucie apporte toujours des fraises.`,
    questions: [
      ['Que partage Lucie pendant l’attente ?', 'Des fraises', 'Des biscuits', 'Une bouteille d’eau'],
      ['Qu’a fait monsieur Diallo à vingt ans ?', 'Il a traversé l’Atlantique en voilier', 'Il a réparé des ascenseurs', 'Il a ouvert un restaurant'],
      ['Que décident les voisins en sortant ?', 'Organiser un repas dans la cour', 'Toujours prendre l’escalier', 'Se plaindre au propriétaire'],
    ],
  },
  {
    id: 'pieuvre',
    title: 'La pieuvre',
    text: `La pieuvre est l’un des animaux les plus étonnants des océans. Elle possède trois cœurs : deux
      envoient le sang vers les branchies, et le troisième le fait circuler dans le reste du corps. Son
      sang est bleu, car il contient du cuivre au lieu du fer. Ses huit bras sont couverts de ventouses
      capables de toucher et de goûter en même temps. Une grande partie de ses neurones se trouve
      d’ailleurs dans ses bras, si bien que chacun peut réagir presque seul. Pour échapper à ses
      prédateurs, la pieuvre change de couleur en une fraction de seconde. Elle peut aussi projeter un
      nuage d’encre, ou se faufiler dans un trou minuscule : à part son bec, son corps ne contient
      aucune partie dure. En captivité, certaines pieuvres apprennent même à dévisser le couvercle d’un
      bocal.`,
    questions: [
      ['Combien de cœurs possède la pieuvre ?', 'Trois', 'Deux', 'Huit'],
      ['Pourquoi son sang est-il bleu ?', 'Il contient du cuivre', 'Il contient beaucoup de sel', 'Il manque d’oxygène'],
      ['Qu’est-ce qui lui permet de passer dans un trou minuscule ?', 'À part son bec, elle n’a aucune partie dure', 'Elle change de couleur', 'Elle projette de l’encre'],
    ],
  },
  {
    id: 'abeilles',
    title: 'La danse des abeilles',
    text: `Quand une abeille découvre un champ de fleurs, elle rentre à la ruche pour prévenir les
      autres. Elle ne peut pas parler, alors elle danse. Si les fleurs sont tout près, elle tourne en
      rond rapidement. Si elles sont loin, elle exécute une danse en forme de huit, en remuant
      l’abdomen pendant la partie droite du trajet. La direction de cette ligne droite indique où se
      trouvent les fleurs par rapport au soleil. La durée du frétillement, elle, renseigne sur la
      distance à parcourir. Les autres ouvrières suivent la danseuse dans l’obscurité de la ruche, en la
      touchant avec leurs antennes. Elles sentent aussi le parfum des fleurs resté sur son corps. Ce
      langage a été décrypté par le chercheur autrichien Karl von Frisch, qui a reçu le prix Nobel en
      1973 pour ses travaux sur le comportement animal.`,
    questions: [
      ['Que fait l’abeille quand les fleurs sont tout près ?', 'Elle tourne en rond rapidement', 'Elle danse en forme de huit', 'Elle reste immobile'],
      ['Qu’indique la durée du frétillement ?', 'La distance jusqu’aux fleurs', 'La couleur des fleurs', 'La quantité de nectar'],
      ['Comment les ouvrières suivent-elles la danse dans le noir ?', 'En touchant la danseuse avec leurs antennes', 'En regardant ses rayures', 'Grâce à la lumière du soleil'],
    ],
  },
  {
    id: 'manchot',
    title: 'Le manchot empereur',
    text: `Le manchot empereur vit en Antarctique, l’endroit le plus froid de la planète. Au début de
      l’hiver, la femelle pond un seul œuf, puis repart vers la mer pour se nourrir. C’est le mâle qui
      reste pour couver. Il garde l’œuf posé sur ses pattes, bien au chaud sous un repli de peau,
      pendant environ deux mois. Durant tout ce temps, il ne mange rien. Pour résister aux tempêtes, les
      mâles se serrent les uns contre les autres en formant un groupe compact. Ils changent
      régulièrement de place, pour que chacun passe à son tour au centre, là où il fait le plus chaud.
      Quand le poussin éclot, la femelle revient enfin, le ventre plein de nourriture. Le mâle, qui a
      perdu une grande partie de son poids, peut alors partir à son tour vers l’océan.`,
    questions: [
      ['Qui couve l’œuf ?', 'Le mâle', 'La femelle', 'Les deux, chacun son tour'],
      ['Pendant combien de temps environ ?', 'Deux mois', 'Deux semaines', 'Six mois'],
      ['Pourquoi les manchots changent-ils de place dans le groupe ?', 'Pour que chacun passe au centre, au chaud', 'Pour surveiller les prédateurs', 'Pour chercher de la nourriture'],
    ],
  },
  {
    id: 'sommeil',
    title: 'Le cerveau la nuit',
    text: `Pendant longtemps, on a cru que le cerveau se mettait au repos quand on dort. En réalité, il
      reste très actif toute la nuit. Le sommeil se découpe en cycles d’environ quatre-vingt-dix
      minutes, qui se répètent quatre à six fois. Pendant le sommeil profond, le cerveau trie les
      informations de la journée et renforce les souvenirs utiles. C’est pour cela qu’une bonne nuit
      aide à retenir ce que l’on a appris la veille. Pendant le sommeil paradoxal, la phase des rêves
      les plus vifs, les muscles du corps sont presque paralysés : c’est ce qui nous empêche de bouger
      pendant nos rêves. Les écrans juste avant de dormir peuvent retarder l’endormissement, car leur
      lumière et leurs contenus stimulent le cerveau. Se coucher et se lever à heures régulières reste
      l’un des meilleurs moyens de bien dormir.`,
    questions: [
      ['Combien de temps dure environ un cycle de sommeil ?', 'Quatre-vingt-dix minutes', 'Trente minutes', 'Trois heures'],
      ['Que fait le cerveau pendant le sommeil profond ?', 'Il renforce les souvenirs utiles', 'Il s’arrête complètement', 'Il produit les rêves les plus vifs'],
      ['Pourquoi ne bouge-t-on pas pendant nos rêves ?', 'Les muscles sont presque paralysés', 'Le cerveau est éteint', 'Le corps est trop fatigué'],
    ],
  },
  {
    id: 'marees',
    title: 'Les marées',
    text: `Sur la plupart des côtes françaises, la mer monte et descend environ deux fois par jour. Ce
      mouvement s’appelle la marée. Il est provoqué surtout par la Lune, qui attire l’eau des océans.
      Le Soleil joue aussi un rôle, mais plus faible, car il est beaucoup plus loin. Quand la Lune et le
      Soleil sont alignés, à la nouvelle lune et à la pleine lune, leurs effets s’additionnent : ce
      sont les grandes marées. Au contraire, quand ils tirent dans des directions différentes, les
      marées sont plus faibles. La baie du Mont-Saint-Michel connaît certaines des plus grandes marées
      d’Europe : l’écart entre la mer haute et la mer basse peut y dépasser treize mètres. À marée
      basse, la mer se retire alors si loin qu’on la voit à peine à l’horizon.`,
    questions: [
      ['Qu’est-ce qui provoque surtout les marées ?', 'La Lune', 'Le vent', 'La chaleur du Soleil'],
      ['Quand ont lieu les grandes marées ?', 'Quand la Lune et le Soleil sont alignés', 'Pendant les tempêtes', 'Au milieu de l’été'],
      ['Combien de fois par jour la mer monte-t-elle environ ?', 'Deux fois', 'Une fois', 'Quatre fois'],
    ],
  },
];
