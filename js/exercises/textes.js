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
  {
    id: 'pellicule',
    title: 'La pellicule oubliée',
    text: `Au marché aux puces, Antoine achète pour cinq euros un vieil appareil photo. En rentrant, il
      découvre qu’une pellicule se trouve encore à l’intérieur. Curieux, il l’apporte chez un photographe
      du quartier pour la faire développer. Une semaine plus tard, il récupère trente-six photos en noir et
      blanc : un mariage dans un village, une plage, un vélo devant une boulangerie. Sur l’une d’elles, on
      lit le nom du village sur un panneau. Antoine publie les images sur un site d’histoire locale. Deux
      jours après, une dame de quatre-vingts ans lui écrit : c’est son propre mariage, en 1968. Elle
      n’avait jamais vu ces photos, prises par un oncle disparu peu après. Antoine prend le train pour lui
      apporter les tirages en main propre.`,
    questions: [
      ['Combien Antoine a-t-il payé l’appareil photo ?', 'Cinq euros', 'Cinquante euros', 'Rien, on le lui a donné'],
      ['Comment Antoine retrouve-t-il la personne des photos ?', 'Il publie les images sur un site d’histoire locale', 'Il interroge le photographe du quartier', 'Il va frapper aux portes du village'],
      ['Que montrent les photos, d’après la dame ?', 'Son propre mariage', 'Les vacances de son oncle', 'L’ouverture de la boulangerie'],
    ],
  },
  {
    id: 'panne',
    title: 'Le soir de la panne',
    text: `Un mardi de janvier, une panne de courant plonge tout le quartier dans le noir à sept heures du
      soir. Chez les Martin, les écrans s’éteignent d’un coup : plus de télévision, plus de console, et les
      téléphones sont presque déchargés. Le père sort les bougies du tiroir de la cuisine, la mère retrouve
      un vieux jeu de cartes. Au début, les deux enfants râlent. Puis Léon, huit ans, découvre la bataille
      corse et gagne quatre parties d’affilée. Sa sœur Jade réclame une revanche, puis une autre. Quand la
      lumière revient, vers dix heures, personne ne remarque tout de suite que la télévision s’est
      rallumée. Le lendemain, la famille décide de garder une soirée sans écrans chaque semaine. C’est Léon
      qui choisit le jour : le mardi, évidemment.`,
    questions: [
      ['Que sort le père pendant la panne ?', 'Des bougies', 'Une lampe de poche', 'Un groupe électrogène'],
      ['Qui gagne quatre parties d’affilée ?', 'Léon', 'Jade', 'La mère'],
      ['Que décide la famille le lendemain ?', 'Garder une soirée sans écrans chaque semaine', 'Acheter une batterie de secours', 'Jouer aux cartes tous les soirs'],
    ],
  },
  {
    id: 'nager',
    title: 'Apprendre à nager',
    text: `Sophie a quarante ans et n’a jamais su nager. Enfant, elle avait eu très peur en tombant dans un
      lac, et elle a toujours évité les piscines. Cette année, elle s’inscrit enfin à des cours pour
      adultes, le samedi matin. Le premier jour, elle ne quitte pas le bord du bassin. Son moniteur, Karim,
      ne la presse pas. Il lui apprend d’abord à souffler dans l’eau, puis à faire la planche en se
      laissant porter, une main sous son dos. Au bout de six semaines, Sophie traverse la petite piscine
      seule, avec des mouvements encore maladroits. Elle sort de l’eau en riant. L’été suivant, pour la
      première fois de sa vie, elle se baigne dans la mer avec ses enfants, qui n’en reviennent pas.`,
    questions: [
      ['Pourquoi Sophie avait-elle peur de l’eau ?', 'Elle était tombée dans un lac enfant', 'Elle avait vu un requin', 'Ses parents lui interdisaient la piscine'],
      ['Qu’est-ce que Karim lui apprend en premier ?', 'À souffler dans l’eau', 'À plonger', 'À nager le crawl'],
      ['Au bout de combien de temps traverse-t-elle la petite piscine seule ?', 'Six semaines', 'Six mois', 'Deux semaines'],
    ],
  },
  {
    id: 'perroquet',
    title: 'Le perroquet du quatrième',
    text: `Depuis une semaine, Élodie entend sonner son téléphone plusieurs fois par jour, mais quand elle le
      regarde, personne ne l’a appelée. Elle pense d’abord à une panne et l’apporte même au magasin, où on
      ne trouve rien d’anormal. Un soir, en arrosant ses plantes sur le balcon, elle entend la sonnerie
      alors que son téléphone est resté dans la cuisine. Le bruit vient d’en haut. Elle monte au quatrième
      et frappe chez son voisin, monsieur Lambert. Sur son épaule est perché un gros perroquet gris, qui
      imite parfaitement la sonnerie. L’oiseau, appelé Copernic, l’a apprise en écoutant le balcon
      d’Élodie, juste en dessous. Pour s’excuser, monsieur Lambert l’invite à prendre le thé. Depuis,
      Élodie a changé de sonnerie, et Copernic a appris la nouvelle.`,
    questions: [
      ['Que fait d’abord Élodie en pensant à une panne ?', 'Elle apporte son téléphone au magasin', 'Elle change de téléphone', 'Elle appelle son opérateur'],
      ['Où était son téléphone quand elle a compris ?', 'Dans la cuisine', 'Sur le balcon', 'Dans sa poche'],
      ['Que se passe-t-il quand Élodie change de sonnerie ?', 'Copernic apprend la nouvelle', 'Copernic arrête d’imiter', 'Monsieur Lambert déménage'],
    ],
  },
  {
    id: 'gateau',
    title: 'Le gâteau d’anniversaire',
    text: `Pour les dix ans de sa fille Zoé, Marc a voulu préparer lui-même un gâteau au chocolat à trois
      étages. Il a suivi la recette à la lettre, mais au moment de le sortir du réfrigérateur, le plat lui
      glisse des mains. Le gâteau s’écrase sur le plan de travail, en gros morceaux mêlés de crème. Les
      invités arrivent dans vingt minutes. Plutôt que de paniquer, Marc récupère les morceaux et les
      dispose dans de grands verres, en alternant le gâteau, la crème et des framboises. Il ajoute des
      copeaux de chocolat sur le dessus. Quand il présente les verres, les enfants croient que c’est voulu
      et trouvent l’idée géniale. Zoé déclare que c’est le meilleur dessert de sa vie, et réclame le même
      pour l’année suivante.`,
    questions: [
      ['Quel âge fête Zoé ?', 'Dix ans', 'Huit ans', 'Douze ans'],
      ['Que fait Marc avec les morceaux du gâteau ?', 'Il les sert dans de grands verres', 'Il les jette et achète un gâteau', 'Il les recolle avec de la crème'],
      ['Que demande Zoé pour l’année suivante ?', 'Le même dessert', 'Un gâteau à quatre étages', 'Un gâteau de la boulangerie'],
    ],
  },
  {
    id: 'echecs',
    title: 'Le collègue discret',
    text: `Au bureau, personne ne connaît vraiment Victor. Arrivé il y a six mois au service comptable, il
      parle peu et déjeune seul, un livre à la main. Un jour, à la cafétéria, deux collègues se disputent
      devant un problème d’échecs publié dans le journal. Victor se penche, regarde la position quelques
      secondes et indique le coup gagnant. Surpris, ils lui demandent d’où il tient ce talent. Victor
      avoue qu’il a été champion régional quand il était adolescent. Le lendemain, une affiche apparaît
      près de la machine à café : tournoi d’échecs tous les jeudis midi. Quinze personnes s’inscrivent dès
      la première semaine. Victor ne gagne pas toujours, car il prend le temps d’expliquer ses coups aux
      débutants. Et il ne déjeune plus jamais seul.`,
    questions: [
      ['Dans quel service travaille Victor ?', 'Au service comptable', 'Au service informatique', 'À l’accueil'],
      ['Quel titre Victor a-t-il remporté adolescent ?', 'Champion régional d’échecs', 'Champion national de bridge', 'Champion de France de dames'],
      ['Pourquoi Victor ne gagne-t-il pas toujours au tournoi ?', 'Il prend le temps d’expliquer aux débutants', 'Il a perdu son niveau', 'Ses collègues sont plus forts que lui'],
    ],
  },
  {
    id: 'parapluie',
    title: 'Le parapluie rouge',
    text: `Un matin d’automne, Paulette, soixante-dix-huit ans, oublie son parapluie rouge dans le bus
      numéro 12. Ce n’est pas un parapluie ordinaire : son mari le lui avait offert pour leurs noces d’or,
      et son prénom est brodé sur la poignée en tissu. Elle appelle le service des objets trouvés, sans
      résultat. Trois jours plus tard, en montant dans le même bus, elle reconnaît le chauffeur. Il sourit,
      se penche sous son siège et lui tend le parapluie. Il l’avait gardé avec lui, persuadé que sa
      propriétaire reprendrait la ligne. Paulette est si émue qu’elle revient le lendemain avec une boîte
      de madeleines faites maison. Depuis, chaque vendredi, elle lui en apporte quelques-unes, et le
      chauffeur attend qu’elle soit assise pour démarrer.`,
    questions: [
      ['Dans quel bus Paulette oublie-t-elle son parapluie ?', 'Le bus numéro 12', 'Le bus numéro 21', 'Le bus de nuit'],
      ['Qu’est-ce qui est brodé sur la poignée ?', 'Le prénom de Paulette', 'Le nom de son mari', 'La date de son mariage'],
      ['Que rapporte Paulette au chauffeur pour le remercier ?', 'Des madeleines faites maison', 'Une bouteille de vin', 'Un nouveau parapluie'],
    ],
  },
  {
    id: 'citrouille',
    title: 'La plus grosse citrouille',
    text: `Dans le jardin partagé de la rue des Tilleuls, chaque automne a lieu un concours de la plus
      grosse citrouille. Depuis cinq ans, c’est toujours monsieur Benali qui gagne, et il garde jalousement
      son secret. Cette année, la petite Ambre, neuf ans, décide de le battre. Elle plante ses graines dès
      avril, arrose tous les soirs et protège sa citrouille du soleil avec un vieux drap. Le jour de la
      pesée, sa citrouille fait cinquante-deux kilos, contre cinquante-huit pour celle de monsieur Benali.
      Ambre est déçue, mais le vieux jardinier vient la voir et lui murmure son secret : il ne garde qu’un
      seul fruit par plante, pour que toute la force aille dans celui-là. L’année suivante, Ambre gagne avec
      soixante et un kilos. Monsieur Benali applaudit le plus fort.`,
    questions: [
      ['Combien pesait la citrouille d’Ambre la première année ?', 'Cinquante-deux kilos', 'Cinquante-huit kilos', 'Soixante et un kilos'],
      ['Quel est le secret de monsieur Benali ?', 'Il ne garde qu’un seul fruit par plante', 'Il arrose avec de l’eau sucrée', 'Il plante ses graines en hiver'],
      ['Comment monsieur Benali réagit-il à la victoire d’Ambre ?', 'Il applaudit le plus fort', 'Il quitte le jardin partagé', 'Il demande une nouvelle pesée'],
    ],
  },
  {
    id: 'tuba',
    title: 'Le tuba trop grand',
    text: `Quand l’orchestre de l’école propose des instruments aux élèves, Noah, sept ans, choisit tout de
      suite le plus gros : le tuba. Le professeur hésite, car l’instrument est presque aussi grand que lui.
      Noah insiste. Les premières semaines sont difficiles : il manque de souffle et le tuba produit surtout
      des bruits de corne de brume. Sa grand-mère lui conseille de souffler dans une paille pour faire des
      bulles dans un verre d’eau, chaque soir, afin d’entraîner ses poumons. Peu à peu, les notes
      deviennent plus justes. Au concert de fin d’année, l’orchestre joue un air de fanfare, et c’est Noah
      qui donne le rythme, assis sur une chaise surélevée. Le public applaudit, et sa grand-mère, au
      premier rang, brandit fièrement une paille.`,
    questions: [
      ['Pourquoi le professeur hésite-t-il ?', 'Le tuba est presque aussi grand que Noah', 'Noah ne sait pas lire la musique', 'Il n’y a plus de tuba disponible'],
      ['Quel exercice la grand-mère conseille-t-elle ?', 'Souffler dans une paille pour faire des bulles', 'Chanter tous les matins', 'Courir avant de jouer'],
      ['Comment Noah est-il installé pendant le concert ?', 'Sur une chaise surélevée', 'Debout sur une estrade', 'Assis par terre'],
    ],
  },
  {
    id: 'labrador',
    title: 'Le chien et le journal',
    text: `Chaque matin, Gustave, un vieux labrador, va chercher le journal devant la porte et le rapporte à
      sa maîtresse, Hélène. Un jour, Hélène remarque que le journal n’est pas le sien : il est adressé à son
      voisin, monsieur Petit. Le lendemain, même chose, puis le surlendemain. Gênée, elle va s’excuser.
      Monsieur Petit éclate de rire : depuis une semaine, il retrouve devant sa porte le magazine de
      jardinage d’Hélène. Gustave fait en réalité un échange. Il prend le journal du voisin, qu’il préfère
      porter parce qu’il est plus épais, et dépose le magazine d’Hélène à sa place. Les deux voisins
      décident de ne rien changer. Ils échangent désormais leurs lectures chaque soir autour d’un café, et
      Gustave reçoit un biscuit pour ses services.`,
    questions: [
      ['À qui est adressé le journal rapporté par Gustave ?', 'À monsieur Petit', 'À Hélène', 'À la boulangerie'],
      ['Pourquoi Gustave préfère-t-il le journal du voisin ?', 'Il est plus épais', 'Il sent le café', 'Il est livré plus tôt'],
      ['Que décident les deux voisins ?', 'De ne rien changer et d’échanger leurs lectures', 'De dresser Gustave autrement', 'De changer de journal'],
    ],
  },
  {
    id: 'pere-noel',
    title: 'Les lettres au Père Noël',
    text: `Dans un village de Bretagne, la boîte aux lettres de la poste reçoit chaque décembre des dizaines
      de lettres adressées au Père Noël. Pendant des années, elles partaient vers un centre de tri en
      ville. Puis Albert, facteur à la retraite, a proposé de s’en occuper. Chaque soir de décembre, il
      s’installe à sa table de cuisine avec une plume et de l’encre verte. Il répond à chaque enfant en
      reprenant un détail de sa lettre : le nom du chat, le cartable perdu, le petit frère qui ronfle. Un
      jour, une maman lui apporte une enveloppe jaunie. Elle contient la réponse qu’Albert lui avait écrite
      trente ans plus tôt, quand elle avait six ans. Elle l’avait gardée, et c’est maintenant sa fille qui
      écrit au Père Noël.`,
    questions: [
      ['Quel était le métier d’Albert ?', 'Facteur', 'Instituteur', 'Libraire'],
      ['Avec quelle encre Albert écrit-il ?', 'De l’encre verte', 'De l’encre rouge', 'De l’encre dorée'],
      ['Que contient l’enveloppe jaunie apportée par la maman ?', 'La réponse qu’Albert lui avait écrite enfant', 'Une lettre de sa fille', 'Une photo du Père Noël'],
    ],
  },
  {
    id: 'marathon',
    title: 'Les derniers kilomètres',
    text: `Au trente-cinquième kilomètre du marathon de Nantes, Bastien sent ses jambes se transformer en
      plomb. Il s’est entraîné pendant un an pour cette course, sa première. Devant lui, un autre coureur
      s’arrête et se tient le mollet en grimaçant : une crampe. Bastien hésite, puis s’arrête à son tour.
      Il lui tend sa bouteille d’eau et l’aide à étirer sa jambe. Le coureur s’appelle Mathis, il a
      soixante ans et court son vingtième marathon. Ils repartent ensemble, en marchant d’abord, puis en
      trottinant. Mathis raconte des histoires de courses passées pour faire oublier la fatigue. Ils
      franchissent la ligne d’arrivée côte à côte, en quatre heures et douze minutes. Bastien n’a pas
      atteint son objectif de temps, mais il dit que c’est la plus belle course qu’il pouvait imaginer.`,
    questions: [
      ['À quel kilomètre Bastien s’arrête-t-il ?', 'Au trente-cinquième', 'Au vingtième', 'Au quarantième'],
      ['Quel âge a Mathis ?', 'Soixante ans', 'Quarante ans', 'Soixante-dix ans'],
      ['Comment Mathis aide-t-il Bastien à finir ?', 'Il raconte des histoires pour faire oublier la fatigue', 'Il lui donne sa bouteille d’eau', 'Il lui prête ses chaussures'],
    ],
  },
  {
    id: 'cle',
    title: 'La clé introuvable',
    text: `Ce dimanche soir, Camille rentre d’un week-end chez ses parents, deux lourds sacs de courses à la
      main. Devant sa porte, elle fouille ses poches, son sac à main, puis son manteau : impossible de
      trouver sa clé. Il est vingt-deux heures. Elle appelle un serrurier, qui annonce une heure d’attente
      et un tarif de nuit élevé. En attendant, assise dans l’escalier, elle discute avec sa voisine de
      palier, qu’elle croisait sans jamais lui parler. Celle-ci lui apporte une tisane et une couverture.
      Quand le serrurier arrive enfin, Camille se lève pour lui laisser le passage et renverse l’un de ses
      sacs. Au milieu des pommes et des yaourts roule sa clé, tombée dedans au supermarché. Le serrurier
      repart en riant, sans rien lui faire payer.`,
    questions: [
      ['Pourquoi Camille ne retrouve-t-elle pas sa clé ?', 'Elle était tombée dans un sac de courses', 'Elle l’avait laissée chez ses parents', 'Sa voisine l’avait ramassée'],
      ['Que lui apporte sa voisine ?', 'Une tisane et une couverture', 'Un double de la clé', 'Un repas chaud'],
      ['Combien Camille paie-t-elle au serrurier ?', 'Rien du tout', 'Le tarif de nuit', 'La moitié du prix'],
    ],
  },
  {
    id: 'igloo',
    title: 'L’igloo de la cour',
    text: `Un matin de février, la neige tombe si fort que l’école du village ferme ses portes. Lucas et ses
      trois cousins décident de construire un igloo dans la cour de leurs grands-parents. Leur grand-père,
      qui a vécu au Canada, leur montre comment faire. Il ne faut pas empiler des boules, mais découper des
      blocs de neige tassée avec une pelle, puis les poser en spirale, en les inclinant légèrement vers
      l’intérieur. Le travail dure tout l’après-midi. Quand le dernier bloc ferme le toit, les enfants se
      glissent à l’intérieur par un petit tunnel. Ils sont surpris : il fait bien plus doux dedans que
      dehors, car la neige isole du froid et du vent. Ils y prennent le goûter, éclairés par une lampe de
      poche, et refusent de rentrer pour le dîner.`,
    questions: [
      ['Pourquoi l’école est-elle fermée ?', 'À cause de fortes chutes de neige', 'Pour les vacances de février', 'À cause d’une panne de chauffage'],
      ['Comment le grand-père conseille-t-il de construire l’igloo ?', 'Avec des blocs de neige tassée posés en spirale', 'En empilant de grosses boules de neige', 'En creusant dans un tas de neige'],
      ['Pourquoi fait-il plus doux dans l’igloo ?', 'La neige isole du froid et du vent', 'Les enfants ont allumé un feu', 'Le grand-père a installé un chauffage'],
    ],
  },
  {
    id: 'renard',
    title: 'Le renard de la gare',
    text: `Pour un concours de photographie sur le thème de la ville la nuit, Margaux se lève à quatre heures
      du matin pendant toute une semaine. Elle photographie des réverbères, des vitrines éteintes, des
      rues mouillées par la pluie. Rien ne lui plaît vraiment. Le dernier jour, en rentrant découragée,
      elle passe devant la gare. Sous la grande horloge, un renard est assis, parfaitement immobile, comme
      s’il attendait un train. Margaux n’a le temps de prendre qu’une seule photo avant que l’animal ne
      disparaisse entre les voitures. L’image est un peu floue, mais la scène est si étrange qu’elle
      l’envoie quand même. Elle remporte le premier prix. Le jury explique que cette photo raconte
      exactement la ville la nuit, quand les humains dorment.`,
    questions: [
      ['À quelle heure Margaux se lève-t-elle pour ses photos ?', 'À quatre heures du matin', 'À minuit', 'À six heures du matin'],
      ['Où se trouve le renard ?', 'Sous la grande horloge de la gare', 'Sur un quai, près d’un train', 'Devant une vitrine éteinte'],
      ['Combien de photos du renard Margaux prend-elle ?', 'Une seule', 'Trois', 'Une dizaine'],
    ],
  },
  {
    id: 'ruches',
    title: 'Les abeilles du toit',
    text: `Sur le toit d’un immeuble de bureaux, en plein centre-ville, Malika s’occupe de quatre ruches. Au
      début, ses collègues avaient peur de se faire piquer en sortant prendre l’air. Elle leur a expliqué
      que les abeilles ne cherchent pas le contact : elles partent butiner jusqu’à trois kilomètres autour,
      dans les parcs, les jardins et les arbres des avenues. En ville, les fleurs sont variées et les
      pesticides plus rares, si bien que les colonies s’y portent souvent bien. En juillet, Malika récolte
      son premier miel. Il a un goût de tilleul, car les avenues voisines en sont bordées. Elle remplit de
      petits pots et en offre un à chaque employé. Depuis, plusieurs collègues lui demandent de les
      emmener sur le toit, en combinaison, pour voir les ruches de près.`,
    questions: [
      ['Combien de ruches Malika a-t-elle sur le toit ?', 'Quatre', 'Deux', 'Dix'],
      ['Pourquoi le miel a-t-il un goût de tilleul ?', 'Les avenues voisines sont bordées de tilleuls', 'Malika ajoute des fleurs de tilleul', 'Les abeilles sont nourries au sirop de tilleul'],
      ['Que demandent désormais certains collègues ?', 'Voir les ruches de près', 'Que les ruches soient déplacées', 'Acheter du miel en grande quantité'],
    ],
  },
  {
    id: 'tablette',
    title: 'La tablette de Rose',
    text: `Pour ses quatre-vingt-cinq ans, Rose reçoit une tablette de la part de ses petits-enfants. Elle la
      range d’abord dans un placard, persuadée qu’elle n’y comprendra jamais rien. Son petit-fils Tom, qui
      vit à Montréal, insiste pour l’appeler en vidéo. Sa voisine, une étudiante, vient lui montrer comment
      faire, et colle des étiquettes de couleur au bord de l’écran : vert pour décrocher, rouge pour
      raccrocher. Le premier appel est chaotique : Tom ne voit que le plafond, puis seulement le front de sa
      grand-mère. Mais au bout de quelques essais, Rose trouve le bon angle. Désormais, chaque dimanche à
      quinze heures, ce qui fait neuf heures du matin à Montréal, elle prend son café avec Tom. Elle a même
      appris à lui envoyer des photos de ses rosiers.`,
    questions: [
      ['Où vit Tom ?', 'À Montréal', 'À Londres', 'À Marseille'],
      ['À quoi servent les étiquettes de couleur ?', 'À savoir comment décrocher et raccrocher', 'À reconnaître les photos', 'À régler le son'],
      ['Que voit Tom lors du premier appel ?', 'Le plafond, puis le front de sa grand-mère', 'Seulement un écran noir', 'Les rosiers de sa grand-mère'],
    ],
  },
  {
    id: 'kintsugi',
    title: 'Le bol fêlé',
    text: `Après des semaines de cours de poterie, Lina termine enfin son premier vrai bol, un peu
      irrégulier mais dont elle est fière. Elle le confie à son professeur pour la cuisson. À la sortie du
      four, une longue fêlure traverse le bord. Lina est très déçue et veut le jeter. Son professeur,
      Kenji, l’en empêche. Il lui parle du kintsugi, une technique japonaise ancienne : au lieu de cacher
      une cassure, on la répare avec une laque mêlée de poudre d’or. L’objet réparé porte ainsi la trace
      de son histoire, et il devient souvent plus précieux qu’avant. Ensemble, ils remplissent la fêlure de
      laque dorée. Lina repart avec un bol traversé d’une ligne brillante. Elle le pose sur son bureau et y
      range ses crayons.`,
    questions: [
      ['Que se passe-t-il pendant la cuisson ?', 'Le bol se fêle', 'Le bol change de couleur', 'Le bol se déforme'],
      ['Qu’est-ce que le kintsugi ?', 'Réparer une cassure avec de la laque et de l’or', 'Cacher une fêlure avec de la peinture', 'Cuire la terre deux fois'],
      ['À quoi Lina utilise-t-elle son bol ?', 'À ranger ses crayons', 'À boire son thé', 'À décorer sa cuisine'],
    ],
  },
  {
    id: 'echange',
    title: 'L’échange de maisons',
    text: `Pour les vacances, la famille Moreau, de Lyon, échange sa maison avec une famille de Lisbonne, les
      Costa. Ils ne se sont jamais rencontrés et ne communiquent que par messages. En arrivant au Portugal,
      les Moreau trouvent une lettre sur la table : la liste des meilleures pâtisseries du quartier, le
      code du portail et une demande, arroser le citronnier du patio. À Lyon, les Costa découvrent à leur
      tour un carnet préparé par les Moreau, avec des idées de balades et une carte des parcs. Pendant deux
      semaines, les deux familles s’envoient des photos de leurs découvertes. À la fin du séjour, chacune
      laisse un cadeau à l’autre : des pâtisseries à la crème d’un côté, un saucisson lyonnais de l’autre.
      L’été suivant, les Costa viennent passer une semaine à Lyon, cette fois chez les Moreau.`,
    questions: [
      ['D’où vient la famille Costa ?', 'De Lisbonne', 'De Porto', 'De Madrid'],
      ['Que demandent les Costa dans leur lettre ?', 'D’arroser le citronnier du patio', 'De nourrir leur chat', 'De relever le courrier'],
      ['Que se passe-t-il l’été suivant ?', 'Les Costa viennent passer une semaine chez les Moreau', 'Les familles échangent de nouveau leurs maisons', 'Les Moreau retournent seuls à Lisbonne'],
    ],
  },
  {
    id: 'phoque',
    title: 'Le phoque du port',
    text: `Un matin de mars, les pêcheurs d’un petit port normand découvrent un phoque allongé sur la cale,
      au milieu des filets. Ils pensent d’abord qu’il est blessé et appellent une association de protection
      des animaux marins. Une bénévole arrive, l’observe de loin et rassure tout le monde : le phoque se
      repose simplement, comme le font souvent ces animaux entre deux parties de pêche. Elle demande
      seulement qu’on reste à distance et qu’on ne le nourrisse pas. Le phoque revient le lendemain, puis
      tous les jours de la semaine, toujours au même endroit. Les pêcheurs le surnomment Marcel. Les enfants
      du village viennent l’observer en silence depuis la jetée, avec des jumelles. Un panneau a même été
      installé : « Marcel se repose, merci de ne pas le déranger. »`,
    questions: [
      ['Que pensent d’abord les pêcheurs ?', 'Que le phoque est blessé', 'Que le phoque veut voler leurs poissons', 'Que le phoque est perdu'],
      ['Que demande la bénévole ?', 'De rester à distance et de ne pas le nourrir', 'De le remettre à l’eau', 'De l’emmener dans un centre de soins'],
      ['Comment les enfants observent-ils le phoque ?', 'En silence avec des jumelles, depuis la jetée', 'En s’approchant pour le caresser', 'Depuis un bateau'],
    ],
  },
  {
    id: 'boite-livres',
    title: 'Le message dans le livre',
    text: `Au coin de la place, une ancienne cabine téléphonique a été transformée en boîte à livres : chacun
      peut en déposer ou en emprunter librement. Un soir, Nadia y prend un roman policier. En l’ouvrant
      chez elle, elle trouve un petit mot glissé entre deux pages : « Si ce livre vous plaît, laissez votre
      avis à la dernière page. » En dessous, trois lecteurs ont déjà écrit, chacun d’une écriture
      différente. Nadia dévore le livre en deux jours, ajoute à son tour quelques lignes, puis le remet dans
      la cabine. Un mois plus tard, elle le retrouve par hasard : la dernière page est pleine, et on a collé
      une feuille supplémentaire. Quelqu’un y propose d’organiser une rencontre entre tous les lecteurs. Le
      samedi suivant, ils sont onze sur la place.`,
    questions: [
      ['Qu’était la boîte à livres auparavant ?', 'Une cabine téléphonique', 'Une boîte aux lettres', 'Un kiosque à journaux'],
      ['Que demande le petit mot glissé dans le livre ?', 'De laisser son avis à la dernière page', 'De rendre le livre avant un mois', 'D’appeler un numéro de téléphone'],
      ['Combien de lecteurs se retrouvent sur la place ?', 'Onze', 'Trois', 'Vingt'],
    ],
  },
  {
    id: 'laverie',
    title: 'Le rendez-vous à la laverie',
    text: `Pour leur premier rendez-vous, Julien a réservé deux places de cinéma. Mais ce soir-là, une
      coupure d’électricité touche le cinéma, et la séance est annulée. Il pleut à verse, et tous les cafés
      du quartier sont pleins. Trempés, Julien et Anaïs se réfugient dans la seule boutique encore éclairée
      : une laverie automatique. Ils s’assoient sur un banc, face aux machines qui tournent. Pour
      plaisanter, Julien commente le linge des inconnus comme un match de football. Anaïs rit tellement
      qu’une dame âgée, qui attendait la fin de son séchage, se joint à la conversation. Elle leur raconte
      qu’elle a rencontré son mari dans une gare, un soir d’orage. Ils restent deux heures. Trois ans plus
      tard, Julien et Anaïs se marient, et la dame de la laverie est invitée au mariage.`,
    questions: [
      ['Pourquoi la séance de cinéma est-elle annulée ?', 'Une coupure d’électricité', 'Le film n’est plus à l’affiche', 'Julien s’est trompé de jour'],
      ['Comment Julien fait-il rire Anaïs ?', 'Il commente le linge comme un match de football', 'Il imite le bruit des machines', 'Il raconte un film'],
      ['Où la dame âgée a-t-elle rencontré son mari ?', 'Dans une gare, un soir d’orage', 'Dans une laverie', 'Au cinéma'],
    ],
  },
  {
    id: 'crevaison',
    title: 'La crevaison',
    text: `Elsa fait le tour du lac à vélo, comme chaque dimanche, quand son pneu arrière se dégonfle d’un
      coup. Elle n’a ni rustine ni pompe. Au bord du chemin, un garçon d’une dizaine d’années pêche avec son
      grand-père. Il s’approche, regarde la roue et annonce, très sérieux, qu’il sait réparer. Il sort une
      petite trousse de son sac, démonte la roue et cherche le trou en plongeant la chambre à air dans le
      lac : des bulles s’échappent à l’endroit de la fuite. Il colle une rustine, regonfle le pneu avec sa
      pompe et remonte la roue. Elsa veut lui donner un billet, mais il refuse. Son grand-père explique que
      c’est lui qui lui a appris, et qu’un service rendu ne se paie pas. Elsa revient le dimanche suivant
      avec des chocolats.`,
    questions: [
      ['Comment le garçon trouve-t-il le trou dans la chambre à air ?', 'En la plongeant dans le lac pour voir les bulles', 'En écoutant le sifflement de l’air', 'En la regonflant très fort'],
      ['Que faisait le garçon avant d’aider Elsa ?', 'Il pêchait avec son grand-père', 'Il faisait du vélo', 'Il se baignait dans le lac'],
      ['Pourquoi le garçon refuse-t-il l’argent ?', 'Un service rendu ne se paie pas', 'Il préfère les chocolats', 'Il a peur de se faire gronder'],
    ],
  },
  {
    id: 'sans-menu',
    title: 'Le restaurant sans menu',
    text: `Dans une petite rue de Bordeaux, le restaurant de Rémi n’a pas de menu. Chaque matin, il va au
      marché et décide de ses plats selon ce qu’il trouve : des asperges au printemps, des tomates anciennes
      en été, des champignons à l’automne. Les clients ne choisissent pas : ils mangent ce que Rémi a
      cuisiné ce jour-là. Au début, beaucoup hésitaient à entrer sans savoir ce qu’ils allaient manger. Rémi
      a alors installé une ardoise à l’entrée, où il dessine chaque jour les légumes achetés le matin. Les
      passants s’arrêtent pour regarder ses croquis, souvent drôles. Aujourd’hui, il faut réserver une
      semaine à l’avance. Les habitués disent que le plus agréable, c’est justement la surprise, et de ne
      pas avoir à choisir.`,
    questions: [
      ['Comment Rémi choisit-il ses plats ?', 'Selon ce qu’il trouve au marché le matin', 'Selon les demandes des clients', 'Selon un menu fixé pour la semaine'],
      ['Que dessine Rémi sur l’ardoise ?', 'Les légumes achetés le matin', 'Le prix des plats', 'Le portrait de ses clients'],
      ['Selon les habitués, qu’y a-t-il de plus agréable ?', 'La surprise, sans avoir à choisir', 'Les prix très bas', 'Le service rapide'],
    ],
  },
  {
    id: 'bateaux',
    title: 'La course de bateaux',
    text: `Chaque année, à la fin du printemps, le village organise une course de bateaux en papier sur le
      ruisseau qui traverse la place. Les enfants plient leurs bateaux pendant des jours, en testant
      différents papiers. Cette année, Maël, huit ans, a une idée : il enduit son bateau de cire de bougie
      pour qu’il ne prenne pas l’eau. Au départ, une vingtaine de bateaux sont posés en même temps sur le
      courant. Plusieurs se coincent dans les herbes, d’autres se renversent au premier virage. Le bateau
      de Maël, lui, reste bien sec et file droit. Mais juste avant l’arrivée, un canard curieux le pousse
      du bec vers la berge. C’est finalement une petite fille de cinq ans qui gagne. Maël repart avec le
      prix spécial du jury : celui du bateau le plus ingénieux.`,
    questions: [
      ['Quelle est l’idée de Maël pour son bateau ?', 'L’enduire de cire de bougie', 'Le plier dans du papier journal', 'Lui ajouter une voile'],
      ['Qu’est-ce qui empêche Maël de gagner ?', 'Un canard pousse son bateau vers la berge', 'Son bateau se renverse au premier virage', 'Son bateau se coince dans les herbes'],
      ['Quel prix Maël reçoit-il ?', 'Le prix du bateau le plus ingénieux', 'Le premier prix', 'Le prix du plus beau bateau'],
    ],
  },
  {
    id: 'colibri',
    title: 'Le colibri',
    text: `Le colibri est le plus petit oiseau du monde : certaines espèces pèsent à peine deux grammes,
      moins qu’une pièce de monnaie. Pour se nourrir, il reste immobile en l’air devant une fleur, comme
      un minuscule hélicoptère, et plonge son long bec dans la corolle pour aspirer le nectar. Ses ailes
      battent si vite, des dizaines de fois par seconde, qu’on les voit à peine et qu’elles produisent un
      léger bourdonnement. C’est aussi le seul oiseau capable de voler en marche arrière. Ce mode de vie
      consomme énormément d’énergie : le colibri doit manger presque sans arrêt pendant la journée. La
      nuit, pour ne pas s’épuiser, il plonge dans une sorte de sommeil très profond. Son cœur ralentit
      fortement et la température de son corps baisse, jusqu’au lever du jour.`,
    questions: [
      ['Comment le colibri se nourrit-il ?', 'Il reste immobile en l’air devant les fleurs', 'Il se pose sur les branches pour manger', 'Il attrape des insectes au sol'],
      ['Que peut faire le colibri, contrairement aux autres oiseaux ?', 'Voler en marche arrière', 'Voler sans battre des ailes', 'Nager sous l’eau'],
      ['Que fait le colibri la nuit pour économiser son énergie ?', 'Il plonge dans un sommeil très profond', 'Il continue à se nourrir', 'Il dort en volant'],
    ],
  },
  {
    id: 'everest',
    title: 'Le toit du monde',
    text: `L’Everest, à la frontière entre le Népal et la Chine, est la plus haute montagne de la planète :
      son sommet culmine à 8\u00a0849 mètres. Les premiers à l’atteindre, en mai 1953, sont le Néo-Zélandais
      Edmund Hillary et Tenzing Norgay, un sherpa népalais. À cette altitude, l’air contient environ trois
      fois moins d’oxygène qu’au bord de la mer. Au-delà de 8\u00a0000 mètres commence ce que les alpinistes
      appellent la zone de la mort : le corps n’arrive plus à s’adapter et s’affaiblit d’heure en heure.
      C’est pourquoi la plupart des grimpeurs utilisent des bouteilles d’oxygène. Ils partent souvent vers
      le sommet au milieu de la nuit, pour avoir le temps de redescendre avant que le temps ne se dégrade
      dans l’après-midi.`,
    questions: [
      ['En quelle année l’Everest a-t-il été gravi pour la première fois ?', 'En 1953', 'En 1923', 'En 1978'],
      ['Comment les alpinistes appellent-ils la zone au-dessus de 8 000 mètres ?', 'La zone de la mort', 'Le camp de base', 'La zone des sherpas'],
      ['Pourquoi les alpinistes partent-ils vers le sommet en pleine nuit ?', 'Pour redescendre avant que le temps se dégrade', 'Pour éviter la chaleur du soleil', 'Pour voir le lever du soleil au sommet'],
    ],
  },
  {
    id: 'lune',
    title: 'La face cachée de la Lune',
    text: `La Lune met environ vingt-sept jours à tourner autour de la Terre, et exactement le même temps à
      tourner sur elle-même. Résultat : elle nous montre toujours la même face. L’autre côté, qu’on appelle
      la face cachée, n’a été photographié pour la première fois qu’en 1959, par une sonde soviétique. La
      Lune se trouve à environ 384\u00a0000 kilomètres de nous, une distance qu’un avion de ligne mettrait plus
      de deux semaines à parcourir. Comme elle n’a pas d’atmosphère, il n’y a ni vent ni pluie à sa
      surface. Les traces de pas laissées par les astronautes depuis 1969 sont donc probablement toujours
      là, presque intactes. Et sans air pour diffuser la lumière, le ciel lunaire reste noir, même en plein
      jour.`,
    questions: [
      ['Pourquoi voit-on toujours la même face de la Lune ?', 'Elle tourne sur elle-même au même rythme qu’autour de la Terre', 'Elle ne tourne pas sur elle-même', 'L’autre face est toujours dans l’ombre'],
      ['Pourquoi les traces de pas des astronautes sont-elles toujours là ?', 'Il n’y a ni vent ni pluie sur la Lune', 'Le sol lunaire est très dur', 'Elles ont été protégées par une bâche'],
      ['De quelle couleur est le ciel de la Lune en plein jour ?', 'Noir', 'Bleu', 'Gris clair'],
    ],
  },
  {
    id: 'dauphins',
    title: 'Le sommeil des dauphins',
    text: `Les dauphins sont des mammifères : comme nous, ils respirent de l’air, par un trou situé sur le
      dessus de leur tête, l’évent. Ils ne peuvent donc pas s’endormir complètement sous l’eau, sous peine
      de se noyer. Leur solution est étonnante : ils dorment avec une seule moitié du cerveau à la fois.
      Pendant que l’une se repose, l’autre reste éveillée pour surveiller les alentours et remonter
      respirer. Ils ferment d’ailleurs souvent un seul œil pendant ce repos. Pour se repérer, les dauphins
      émettent des clics et écoutent leur écho, un peu comme un sonar. Chacun possède aussi un sifflement
      qui lui est propre, et que les autres membres du groupe reconnaissent. Certains chercheurs le
      comparent à un prénom.`,
    questions: [
      ['Par où les dauphins respirent-ils ?', 'Par l’évent, sur le dessus de la tête', 'Par des branchies', 'Uniquement par la bouche'],
      ['Comment les dauphins dorment-ils ?', 'Avec une seule moitié du cerveau à la fois', 'Posés au fond de l’eau', 'Seulement quelques secondes par jour'],
      ['À quoi certains chercheurs comparent-ils le sifflement de chaque dauphin ?', 'À un prénom', 'À une chanson d’amour', 'À un cri d’alarme'],
    ],
  },
  {
    id: 'cafe',
    title: 'La légende du café',
    text: `Selon une légende, le café aurait été découvert en Éthiopie par un berger nommé Kaldi. Il aurait
      remarqué que ses chèvres devenaient très agitées après avoir mangé les fruits rouges d’un arbuste.
      Intrigué, il en aurait goûté à son tour et se serait senti plein d’énergie. Aujourd’hui, on sait
      expliquer cet effet. Tout au long de la journée, notre cerveau accumule une substance, l’adénosine,
      qui nous donne peu à peu envie de dormir. La caféine prend sa place sur les récepteurs du cerveau,
      et masque ainsi la sensation de fatigue, sans la faire disparaître. Son effet est maximal environ une
      demi-heure à une heure après la tasse. Comme le corps met plusieurs heures à l’éliminer, un café
      pris en fin d’après-midi peut encore gêner l’endormissement le soir.`,
    questions: [
      ['Qui aurait découvert le café, selon la légende ?', 'Un berger éthiopien', 'Un marchand vénitien', 'Un moine chinois'],
      ['Qu’est-ce qui avait attiré l’attention du berger ?', 'Ses chèvres étaient très agitées', 'Les fruits sentaient très bon', 'Ses chèvres refusaient de manger les fruits'],
      ['Comment la caféine agit-elle sur la fatigue ?', 'Elle la masque sans la faire disparaître', 'Elle la supprime pour la journée', 'Elle remplace le sommeil'],
    ],
  },
  {
    id: 'fourmis',
    title: 'Les routes des fourmis',
    text: `Quand une fourmi trouve de la nourriture, elle rentre à la fourmilière en laissant derrière elle
      une trace odorante sur le sol, appelée phéromone. Ses compagnes suivent cette piste invisible et la
      renforcent à leur tour en revenant chargées. Plus le chemin est court, plus il est parcouru souvent,
      et plus son odeur devient forte. Peu à peu, la colonie finit ainsi par emprunter le trajet le plus
      rapide, sans qu’aucune fourmi n’ait de plan d’ensemble. Quand la source de nourriture s’épuise, plus
      personne ne renforce la piste, et l’odeur s’efface. Cette organisation a inspiré des informaticiens,
      qui s’en servent pour calculer des itinéraires. Quant à la force des fourmis, elle est surprenante :
      certaines espèces portent des charges plusieurs dizaines de fois plus lourdes que leur corps.`,
    questions: [
      ['Comment une fourmi indique-t-elle le chemin vers la nourriture ?', 'Elle laisse une trace odorante', 'Elle danse devant la fourmilière', 'Elle guide ses compagnes une par une'],
      ['Pourquoi la colonie finit-elle par prendre le chemin le plus court ?', 'Il est parcouru plus souvent, donc son odeur est plus forte', 'La reine choisit le meilleur trajet', 'Les fourmis mémorisent la carte du terrain'],
      ['Que se passe-t-il quand la nourriture est épuisée ?', 'L’odeur de la piste s’efface', 'Les fourmis détruisent la piste', 'La piste reste marquée pour toujours'],
    ],
  },
  {
    id: 'cernes',
    title: 'Les cernes des arbres',
    text: `Quand on coupe le tronc d’un arbre, on voit apparaître des cercles qui partent du cœur : ce sont
      les cernes. Dans les régions où les saisons sont marquées, l’arbre en fabrique un par an. Au
      printemps, il pousse vite et produit un bois clair ; en fin d’été, sa croissance ralentit et le bois
      devient plus sombre. En comptant les cernes, on connaît donc son âge. Mais ils racontent aussi son
      histoire : un cerne large signale une année favorable, avec de la pluie et de la chaleur, tandis
      qu’un cerne étroit trahit une sécheresse ou un hiver rigoureux. Grâce à cette méthode, les
      scientifiques reconstituent le climat des siècles passés. Certains pins de Californie dépassent
      ainsi les quatre mille ans.`,
    questions: [
      ['Combien de cernes un arbre fabrique-t-il par an là où les saisons sont marquées ?', 'Un seul', 'Deux', 'Un par saison, donc quatre'],
      ['Que signale un cerne étroit ?', 'Une année difficile, sèche ou froide', 'Une année très pluvieuse', 'Un arbre qui a été taillé'],
      ['Quel âge peuvent dépasser certains pins de Californie ?', 'Quatre mille ans', 'Quatre cents ans', 'Dix mille ans'],
    ],
  },
  {
    id: 'orage',
    title: 'Compter l’orage',
    text: `Pendant un orage, l’éclair et le tonnerre se produisent en même temps. Pourtant, on voit toujours
      l’éclair avant d’entendre le grondement. La raison est simple : la lumière voyage presque
      instantanément, alors que le son parcourt environ un kilomètre en trois secondes. On peut donc
      estimer la distance de l’orage : il suffit de compter les secondes entre l’éclair et le tonnerre,
      puis de diviser par trois pour obtenir des kilomètres. Si l’écart diminue d’un éclair à l’autre,
      l’orage se rapproche. Le tonnerre lui-même vient de la chaleur de l’éclair, qui atteint environ
      trente mille degrés, bien plus que la surface du Soleil. L’air chauffé brutalement se dilate d’un
      coup, ce qui crée une onde de choc : c’est elle que l’on entend.`,
    questions: [
      ['Pourquoi voit-on l’éclair avant d’entendre le tonnerre ?', 'La lumière va beaucoup plus vite que le son', 'Le tonnerre se produit après l’éclair', 'Le son est freiné par les nuages'],
      ['Quinze secondes séparent l’éclair du tonnerre. À quelle distance est l’orage ?', 'Environ cinq kilomètres', 'Environ quinze kilomètres', 'Environ un kilomètre'],
      ['D’où vient le bruit du tonnerre ?', 'De l’air chauffé qui se dilate d’un coup', 'Du choc entre deux nuages', 'De la pluie qui tombe très fort'],
    ],
  },
  {
    id: 'oubli',
    title: 'La courbe de l’oubli',
    text: `À la fin du dix-neuvième siècle, le psychologue allemand Hermann Ebbinghaus s’est pris lui-même
      comme cobaye. Il apprenait des listes de syllabes sans aucun sens, puis mesurait combien il en
      retenait après quelques heures, quelques jours ou quelques semaines. Ses résultats ont montré que
      l’on oublie très vite au début : une grande partie de ce qu’on vient d’apprendre s’efface dès le
      premier jour, puis l’oubli ralentit. Il a aussi découvert un remède. Chaque fois qu’on révise une
      information juste au moment où elle commence à s’échapper, on l’oublie ensuite moins vite. En
      espaçant les révisions de plus en plus, on finit par la retenir durablement. Cette méthode, appelée
      répétition espacée, est aujourd’hui utilisée par de nombreuses applications pour apprendre les
      langues.`,
    questions: [
      ['Sur qui Ebbinghaus a-t-il mené ses expériences ?', 'Sur lui-même', 'Sur ses étudiants', 'Sur des enfants'],
      ['Quand oublie-t-on le plus vite, selon ses résultats ?', 'Juste après avoir appris', 'Après plusieurs semaines', 'Pendant la nuit'],
      ['Quel est le principe de la répétition espacée ?', 'Réviser à des intervalles de plus en plus longs', 'Réviser plusieurs fois le même jour', 'Apprendre une seule fois, mais longtemps'],
    ],
  },
  {
    id: 'chameau',
    title: 'La bosse du chameau',
    text: `Contrairement à une idée très répandue, la bosse du chameau ne contient pas d’eau, mais de la
      graisse. C’est une réserve d’énergie dans laquelle l’animal puise quand la nourriture manque. Quand
      il jeûne longtemps, sa bosse se ramollit et retombe sur le côté. Le chameau résiste pourtant
      remarquablement à la soif : il peut perdre une grande partie de l’eau de son corps sans danger, puis
      boire jusqu’à une centaine de litres en quelques minutes seulement. Ses longs cils et ses narines,
      qu’il peut fermer, le protègent des tempêtes de sable. Sous ses pieds, de larges coussinets
      l’empêchent de s’enfoncer dans le sable, comme des raquettes dans la neige. Le chameau a deux
      bosses, tandis que son cousin le dromadaire n’en a qu’une.`,
    questions: [
      ['Que contient la bosse du chameau ?', 'De la graisse', 'De l’eau', 'Des muscles'],
      ['À quoi servent les larges coussinets sous ses pieds ?', 'À ne pas s’enfoncer dans le sable', 'À courir plus vite', 'À se protéger de la chaleur du sol'],
      ['Combien de bosses a le dromadaire ?', 'Une', 'Deux', 'Trois'],
    ],
  },
  {
    id: 'tardigrade',
    title: 'L’ourson d’eau',
    text: `Le tardigrade mesure moins d’un millimètre et ressemble à un petit ours dodu à huit pattes, d’où
      son surnom d’ourson d’eau. On le trouve presque partout : dans la mousse des toits, au fond des
      océans ou dans les glaces polaires. Sa particularité est une résistance hors du commun. Quand son
      milieu s’assèche, il se recroqueville, perd presque toute son eau et met sa vie en pause. Dans cet
      état, il supporte des froids extrêmes, de fortes radiations et même le vide spatial : en 2007, des
      tardigrades envoyés en orbite autour de la Terre sont revenus vivants. Il suffit ensuite d’un peu
      d’eau pour qu’ils se réveillent, parfois après des années, et reprennent leur vie comme si de rien
      n’était.`,
    questions: [
      ['À quoi ressemble le tardigrade ?', 'À un petit ours à huit pattes', 'À une minuscule araignée', 'À un ver de terre'],
      ['Que fait le tardigrade quand son milieu s’assèche ?', 'Il met sa vie en pause', 'Il creuse pour trouver de l’eau', 'Il se déplace vers un lac'],
      ['Que s’est-il passé en 2007 ?', 'Des tardigrades sont revenus vivants de l’espace', 'On a découvert le premier tardigrade', 'Des tardigrades ont été trouvés sur la Lune'],
    ],
  },
  {
    id: 'eiffel',
    title: 'La tour qui devait disparaître',
    text: `La tour Eiffel a été construite pour l’Exposition universelle de 1889, organisée à Paris. À
      l’époque, elle ne devait rester debout que vingt ans avant d’être démontée. Beaucoup d’artistes la
      trouvaient d’ailleurs affreuse et avaient signé une lettre de protestation dans les journaux. Gustave
      Eiffel a trouvé un moyen de la sauver : il l’a mise au service de la science. Il y a installé un
      laboratoire de météorologie et encouragé des expériences de radio. Pendant la Première Guerre
      mondiale, son antenne a permis d’intercepter des messages ennemis, et plus personne n’a parlé de la
      détruire. Aujourd’hui, la tour est repeinte à la main environ tous les sept ans, avec une soixantaine
      de tonnes de peinture.`,
    questions: [
      ['Combien de temps la tour Eiffel devait-elle rester debout ?', 'Vingt ans', 'Cinq ans', 'Cent ans'],
      ['Comment Gustave Eiffel a-t-il sauvé sa tour ?', 'En la mettant au service de la science', 'En la vendant à la ville de Paris', 'En y ouvrant un restaurant'],
      ['Tous les combien la tour est-elle repeinte ?', 'Environ tous les sept ans', 'Chaque année', 'Tous les vingt ans'],
    ],
  },
  {
    id: 'taxis',
    title: 'Les taxis de Londres',
    text: `Pour conduire un taxi noir à Londres, il faut réussir un examen redoutable surnommé « le Savoir ».
      Les candidats doivent mémoriser des milliers de rues, de monuments et de raccourcis, sans jamais
      consulter de carte ni de GPS. La préparation dure souvent trois à quatre ans, à sillonner la ville en
      scooter. Au début des années 2000, une équipe de chercheurs a étudié le cerveau de ces chauffeurs.
      Elle a découvert que l’hippocampe, une région liée à la mémoire des lieux, était plus développé chez
      eux que chez d’autres personnes. Mieux encore, cette différence augmentait avec les années de
      métier. Cette étude est devenue un exemple célèbre de plasticité cérébrale : comme un muscle, le
      cerveau se transforme selon la manière dont on l’entraîne.`,
    questions: [
      ['Comment s’appelle l’examen des chauffeurs de taxi londoniens ?', 'Le Savoir', 'Le Grand Tour', 'La Carte'],
      ['Quelle région du cerveau était plus développée chez les chauffeurs ?', 'L’hippocampe', 'Le cervelet', 'La zone du langage'],
      ['Qu’est-ce que cette étude a montré ?', 'Le cerveau se transforme selon l’entraînement', 'Le GPS abîme la mémoire', 'La mémoire baisse avec l’âge'],
    ],
  },
  {
    id: 'sterne',
    title: 'Le plus long voyage',
    text: `La sterne arctique est un oiseau de mer d’une centaine de grammes à peine. Elle détient pourtant le
      record du plus long voyage du monde animal. Chaque année, elle quitte l’Arctique, où elle se
      reproduit pendant l’été, pour rejoindre l’Antarctique, à l’autre bout de la planète, puis elle
      revient. En suivant les vents plutôt que la ligne droite, elle parcourt environ 70\u00a0000 kilomètres
      par an. Comme elle passe l’été au nord puis l’été au sud, c’est probablement l’animal qui voit le
      plus de lumière du jour. Une sterne pouvant vivre une trentaine d’années, la distance parcourue sur
      toute sa vie correspond à plusieurs allers-retours entre la Terre et la Lune. Elle se nourrit en
      plongeant pour attraper de petits poissons.`,
    questions: [
      ['Où la sterne arctique part-elle après l’été dans l’Arctique ?', 'En Antarctique', 'En Afrique', 'Au bord de la Méditerranée'],
      ['Pourquoi voit-elle plus de lumière du jour que les autres animaux ?', 'Elle vit l’été au nord puis l’été au sud', 'Elle vole surtout la nuit', 'Elle vit près de l’équateur'],
      ['Comment la sterne se nourrit-elle ?', 'En plongeant pour attraper des poissons', 'En mangeant des graines', 'En chassant des insectes en vol'],
    ],
  },
  {
    id: 'colle',
    title: 'La colle ratée',
    text: `En 1968, Spencer Silver, chimiste dans l’entreprise américaine 3M, cherche à mettre au point une
      colle très puissante. Il obtient exactement l’inverse : une colle qui tient à peine et se décolle
      sans laisser de trace. Personne ne lui trouve d’utilité, et l’invention dort dans un tiroir pendant
      des années. Un de ses collègues, Art Fry, chante dans une chorale le dimanche. Il est agacé par les
      marque-pages en papier qui glissent sans cesse de son livre de chants. Il a alors l’idée de les
      enduire de la colle de Spencer : ils restent en place et s’enlèvent sans abîmer les pages. De cette
      idée naissent les petits papiers jaunes repositionnables, vendus à partir de 1980 et utilisés
      aujourd’hui dans le monde entier.`,
    questions: [
      ['Que cherchait à inventer Spencer Silver ?', 'Une colle très puissante', 'Un nouveau papier', 'Un marque-page'],
      ['Pourquoi Art Fry était-il agacé ?', 'Ses marque-pages glissaient de son livre de chants', 'Sa colle ne tenait pas', 'Il perdait ses partitions'],
      ['Que s’est-il passé avec l’invention au début ?', 'Elle est restée des années sans utilité', 'Elle a été vendue tout de suite', 'Elle a été interdite'],
    ],
  },
];
