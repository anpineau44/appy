# Le modèle de données d'Appy — Guide de découverte

*Ce document explique comment l'information est organisée chez Appy : quelles sont les grandes "briques" du système, pourquoi elles existent séparément, et comment elles se relient entre elles. L'objectif est que n'importe qui — nouvel arrivant compris — puisse comprendre la logique métier avant de regarder la moindre table de base de données.*

## Vue d'ensemble

Appy est une structure qui accompagne des ONG. Son activité tourne autour de quatre grands piliers, tous rattachés aux deux entités centrales que sont l'**Organisation** (l'ONG) et la **Personne** (l'individu) :

- **Formations** : Appy forme les ONG et leurs équipes.
- **Bookings** : les ONG utilisent les espaces (salles, workspaces) d'Appy.
- **Consulting** : les équipes d'Appy accompagnent directement des ONG.
- **Impact Annuel** : chaque année, Appy mesure la progression de chaque ONG et sa propre contribution à cette progression.

Un principe traverse tout le modèle : **on n'écrase jamais une information, on l'historise**. Si le statut d'une organisation ou le rôle d'une personne change, on garde une trace de l'ancien état plutôt que de le remplacer. C'est pour ça que plusieurs entités ci-dessous existent uniquement pour "dater" une relation dans le temps.

---

## 1. Organisation

Représente une ONG accompagnée par Appy.

**Attributs :** Nom, Nom officiel, Nom officiel abrégé, Nom anglais, Date de création, Statut d'utilité publique, Statut à but non lucratif, Numéro d'enregistrement, Numéro d'identification fiscale.

> Statut d'utilité publique et Statut à but non lucratif sont volontairement deux champs séparés : ce sont deux qualifications légales distinctes, une ONG peut avoir l'une sans l'autre.

**Relations :** a plusieurs Personnes (via *Rattachement Personne-Organisation*), plusieurs Rôles à travers ses membres, participe à plusieurs Sessions de Formation, a un Impact Annuel par an, est liée à plusieurs Bookings, reçoit plusieurs Consulting.

## 2. Statut d'Adhésion de l'Organisation à Appy

*(anciennement "Organization Membership Status")*

À ne pas confondre avec le lien entre une personne et son ONG : ceci historise la relation entre **l'ONG elle-même et Appy** — est-elle membre actif, en sommeil, ou est-elle partie ? Cette relation existe indépendamment des personnes qui y travaillent : une ONG peut redevenir active même si tout son personnel a changé entre-temps.

**Attributs :** Statut (active / dormant / left), Date début, Date fin.

**Relations :** appartient à une Organisation. Une organisation peut avoir plusieurs statuts au fil du temps, mais un seul actif à un instant donné.

## 3. Personne

Représente un individu, qui peut être lié à plusieurs ONG au cours de sa vie.

**Attributs :** Prénom, Nom, Email, Téléphone.

**Relations :** peut appartenir à plusieurs Organisations, participer à plusieurs Sessions de Formation (comme Formateur, Co-formateur, Facilitateur ou Participant), participer à plusieurs Bookings, participer à plusieurs Consulting.

## 4. Rattachement Personne-Organisation

*(anciennement "Organization Membership")*

Historise la relation entre **une personne précise et une ONG précise** — à distinguer du Statut d'Adhésion ci-dessus, qui concerne l'ONG dans son ensemble.

**Attributs :** Statut (active / congé / congé maternité / terminé), Date début, Date fin.

**Relations :** une Organisation, une Personne. Peut porter un ou plusieurs Rôles.

## 5. Rôle dans l'Organisation

Un ou plusieurs rôles qu'une personne occupe au sein d'une ONG, en simultané si besoin (ex. Trésorier et Directeur en même temps).

**Attributs :** Rôle (liste éditable depuis l'interface — ex. Leader, Directeur, Responsable communication, Trésorier), Date début, Date fin.

**Relations :** appartient à un Rattachement Personne-Organisation.

## 6. Formation

Un programme de formation proposé par Appy.

**Attributs :** Nom, Thème, Description, Prix total.

> Le prix est fixé au niveau du programme entier, pas par séance : une Formation peut être découpée en plusieurs Sessions sans que chacune ait son propre tarif.

**Relations :** contient une ou plusieurs Sessions de Formation.

## 7. Session de Formation

Une occurrence planifiée d'une Formation — la date et le lieu concrets où elle a lieu.

**Attributs :** Date début, Date fin, Nombre d'heures (calculé automatiquement), Statut (Planifié / Terminé), Type (liste éditable depuis l'interface — ex. Formation / Atelier / Série d'ateliers / Session d'atelier / Réunion de gestion).

> Le champ "Lieu" en texte libre disparaît : il devient une vraie relation vers **Ressource**, le même catalogue que celui utilisé par les Bookings. Cette relation est **optionnelle (nullable)**, parce que la donnée n'est pas encore renseignée proprement pour toutes les sessions aujourd'hui — on pourra la compléter progressivement sans bloquer la saisie des sessions dont le lieu n'est pas encore connu.

**Relations :** appartient à une Formation, a plusieurs Participants, éventuellement une **Ressource** (lieu où elle se déroule — optionnel).

## 8. Participation à une Formation

Le lien entre une Personne et une Session de Formation précise.

**Attributs :** Date d'inscription, Statut (Inscrit / Présent / Absent / Annulé), Rôle (Formateur / Co-formateur / Facilitateur / Participant).

**Relations :** une Personne, une Session de Formation, une Organisation.

## 9. Impact Annuel

Chaque année, Appy recueille des indicateurs clés pour chaque Organisation, afin de mesurer sa progression et la contribution d'Appy à cette progression.

**Attributs :** Date début, Date fin (période couverte par le rapport), Chiffre d'affaires total, Dons privés, Dons d'entreprise, Revenus propres, Subventions, Employés, Heures de travail mensuelles, Bénévoles, Heures de bénévolat mensuelles, Bénéficiaires directs, Bénéficiaires indirects, **Contribution Appy** (booléen).

> Date début / Date fin remplacent l'ancien champ "Année" : elles donnent la période exacte couverte par le rapport, et c'est sur cette base que se juge **Contribution Appy** — a-t-on eu le temps de contribuer significativement sur cette période ? Si besoin d'afficher une année, elle peut être déduite de ces dates plutôt que stockée séparément (même logique que pour la Durée d'un Booking, jamais stockée en dur non plus).
>
> Les champs "Unité de mesure" et "Impact subjectif" ont été retirés du modèle.
>
> **Cas d'une ONG qui quitte puis revient chez Appy :** c'est justement le rôle de l'entité *Statut d'Adhésion de l'Organisation à Appy* (section 2) — elle conserve l'historique complet des périodes actives / en sommeil / quittées d'une organisation, sans jamais rien écraser. Pour juger si Appy a pu avoir un impact sur une période de rapport donnée, il suffit de croiser les dates du rapport avec l'historique des statuts d'adhésion de cette organisation sur la même période : si l'ONG était active suffisamment longtemps pendant la période couverte, une contribution est plausible ; si elle était en sommeil ou n'était pas encore revenue, ça se voit immédiatement dans l'historique. **Contribution Appy** reste un jugement renseigné pour chaque rapport (ce n'est pas calculé automatiquement), mais c'est cet historique qui permet de le justifier — y compris dans les cas d'allers-retours.

**Relations :** une par Organisation, par an.

## 10. Ressource

Une salle ou un espace physique appartenant à Appy (workspace, salle de réunion, salle de formation). C'est un **catalogue permanent** : une même Ressource est réutilisée d'un Booking à l'autre dans le temps, avec des caractéristiques fixes.

**Attributs :** Nom, Type (liste éditable depuis l'interface — ex. Workspace / Meeting room / Training room / Table de travail individuelle), Capacité max.

> Une table de travail individuelle est simplement une Ressource comme une autre, avec sa propre ligne dans le catalogue et une Capacité max de 1. Le système générique (Nom + Type + Capacité) suffit sans aucune adaptation — c'est justement l'intérêt d'avoir factorisé Ressource plutôt que de coder un cas particulier par type d'espace.

**Relations :** peut être associée à plusieurs Bookings au fil du temps, et à plusieurs Sessions de Formation (lien optionnel).

## 11. Booking

*(anciennement "Réservation")*

Représente l'utilisation d'une Ressource par une ou plusieurs ONG sur une période donnée. Sert à générer des statistiques d'usage des espaces.

**Attributs :** Nom, Date début, Heure début, Date fin, Heure fin, Durée (calculée automatiquement à partir des dates/heures, jamais stockée en dur), Notes.

**Relations :**
- une **Ressource**.
- une ou plusieurs **Organisations** (au moins une obligatoire).
- une ou plusieurs **Personnes** / Participants (au moins une obligatoire), dont une est marquée **Responsable** — le contact principal en cas de problème avec la réservation.

> Comme chaque Booking doit obligatoirement avoir au moins une Personne liée, on sait toujours qui est concerné par la réservation sans avoir besoin d'un champ de traçabilité séparé.

## 12. Consulting

Représente du temps passé à accompagner une ou plusieurs ONG.

**Attributs :** Date début, Date fin, Durée (stockée en minutes — l'unité de référence — puis calculée/affichée en heures), Catégorie, Détails.

**Relations :**
- une ou plusieurs **Organisations bénéficiaires**.
- une ou plusieurs **Personnes organisatrices** : chacune représente soit Appy, soit une ONG précise pour cette session — ce n'est donc plus forcément un membre de l'équipe Appy.
- une ou plusieurs **Personnes participantes**, pouvant appartenir à plusieurs ONG différentes.

> Comme une Personne organisatrice peut représenter Appy ou une ONG selon les cas, on garde une indication explicite de qui elle représente pour cette session précise (Appy n'est pas modélisée comme une Organisation parmi d'autres, donc ce n'est pas un simple lien vers Organisation).

---

## Principes de modélisation

- Chaque entité a une identité unique.
- Chaque fait métier n'existe qu'une seule fois (source de vérité unique).
- Les relations qui évoluent dans le temps (adhésions, rôles, participations…) sont historisées plutôt qu'écrasées.
- Les valeurs calculables (durée, éventuellement année) ne sont jamais stockées en double — elles se déduisent des dates/heures sources.
- Les statuts de workflow fermés (Statut d'adhésion, Statut de participation à une formation, Statut d'une Session) sont des **enums fixes** : la logique applicative dépend de leur valeur exacte, les changer nécessite une évolution du code, pas juste une saisie.
- Les listes descriptives (Type de Ressource, Rôle dans l'Organisation, Type de Session de Formation) sont des **tables de référence éditables** (code + libellé + actif) : l'équipe peut en ajouter depuis l'interface sans redéploiement, parce que ce sont de simples catégories sans comportement applicatif spécifique attaché.
- Le modèle représente la réalité métier d'Appy et reste indépendant de toute implémentation technique (base de données, API, interface).

## Prochaine étape proposée

Passer de ce modèle conceptuel à un schéma relationnel : tables, clés primaires/étrangères, cardinalités précises, et choix des types de données.
