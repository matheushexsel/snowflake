// Terms, privacy notice and refund policy, in the six site languages.
// Each page is a title, a one-line description and a list of [heading, paragraph].
// {email} is replaced by the contact address.

const en = {
  links: { terms: 'Terms', privacy: 'Privacy', refunds: 'Refunds', contact: 'Contact' },
  updated: 'Last updated: 12 December 2026',
  buy_final: 'The file is made for you and delivered at once, so all sales are final. By buying you accept the Terms and the Refund policy.',
  terms: { title: 'Terms of service', desc: 'The terms that apply when you use Bornflake and buy a snowflake certificate.', sections: [
    ['What Bornflake is', 'Bornflake creates a digital picture of a snow crystal from the weather recorded at the place, date and hour of a birth, together with a certificate that carries a verifiable QR code. It is a decorative and commemorative product. The crystal is grown by a computer model from historical weather estimates and is not a photograph or a scientific measurement.'],
    ['Free preview and purchase', 'You can create a preview free of charge. The print-ready file is sold as a one-time purchase at the price shown before you pay. Taxes, where they apply, are included in that price.'],
    ['Payment', 'Our order process is conducted by our online reseller Dodo Payments. Dodo Payments is the Merchant of Record for all our orders. Dodo Payments provides all customer service inquiries related to payment and handles returns where the law requires them. We never see or store your card details.'],
    ['Delivery', 'The product is a digital image file (PNG, 5400 x 7200 pixels). It is generated and made available for download immediately after your payment is confirmed. Nothing is shipped. Printing and framing are up to you.'],
    ['All sales are final', 'Because each file is made to order and delivered immediately, we do not offer refunds. The details are in our Refund policy, which is part of these terms.'],
    ['Your details', 'You are responsible for the name, date, time and place you enter. Please check the free preview carefully before buying: the certificate is produced exactly as shown there.'],
    ['What you may do with the file', 'You may print the file, frame it, display it and give it as a gift, for personal and non-commercial use. You may not resell the file or the design, or present it as an official document.'],
    ['One of a kind', 'Every certificate has its own serial number and its crystal shape is registered so that it is not issued twice. The QR code can be checked on this site for as long as the site is in operation. We cannot promise that the site will be available forever.'],
    ['Liability', 'The service is provided as it is. To the extent the law allows, our liability for any claim related to a purchase is limited to the amount you paid for it. Nothing in these terms limits rights that the law gives you and that cannot be waived.'],
    ['Changes and contact', 'We may update these terms; the version in force is the one published here on the day of your purchase. Questions: {email}.'],
  ] },
  privacy: { title: 'Privacy notice', desc: 'What Bornflake does with the birth details you type in, and what it does not keep.', sections: [
    ['The short version', 'We do not keep a database of the people whose details are entered on this site. The name, date, time and place of birth are used once to look up the weather and draw the certificate.'],
    ['What we process', 'The name, date, time and city of birth you enter are sent to our server to create the preview and the certificate. The coordinates of the city and the date are sent to a weather archive service (Open-Meteo) to read the weather. The name is not sent to that service.'],
    ['What stays in the QR code', 'The certificate must be verifiable without a database, so the QR code itself contains the name, date, hour and place printed on the certificate, protected by a digital signature. Anyone who scans the printed QR code can read those same details. Keep this in mind when sharing photos of the certificate.'],
    ['What we store', 'For each certificate sold we store a short technical fingerprint of the crystal shape and the certificate number, so the same crystal is never issued twice. That record contains no name, date or place.'],
    ['Payments', 'Payments are processed by Dodo Payments, which acts as Merchant of Record and collects the buyer\'s email, country and payment details under its own privacy policy. We do not receive card numbers.'],
    ['Hosting, cookies and tracking', 'The site is hosted by Vercel, which keeps standard technical logs such as IP addresses for security and operation. We set one cookie to remember your language. We count visits with Vercel Web Analytics, which uses no cookies and shows us only anonymous, aggregated figures such as pages viewed and country. The birth details you type are never sent to it. We use no advertising trackers. The payment window loads scripts from Dodo Payments.'],
    ['Your rights and contact', 'You can ask what we hold about you or request deletion at {email}. Since we keep no personal database, in most cases there is nothing stored to delete. For payment records, contact Dodo Payments.'],
  ] },
  refunds: { title: 'Refund policy', desc: 'All Bornflake sales are final: the file is made to order and delivered immediately.', sections: [
    ['All sales are final', 'Each certificate is generated for one person from the details you provide, and is delivered as a digital file the moment your payment is confirmed. For that reason we do not offer refunds, returns or exchanges once the file has been delivered.'],
    ['See it before you buy', 'The preview is free and shows the crystal and the text exactly as they will appear on the certificate. Please check the name, date and place before you pay.'],
    ['Immediate delivery', 'By completing the purchase you ask us to deliver the digital file immediately, and you acknowledge that, where the law provides a right to withdraw from an online purchase, that right ends once the file is delivered, to the extent the law permits.'],
    ['If something goes wrong on our side', 'If you paid and could not download the file, or the file is damaged, write to {email} within 14 days with your payment receipt. We will deliver the file again, and if we cannot deliver a working file we will refund your payment.'],
    ['Your legal rights', 'This policy does not remove any right that the consumer law of your country gives you and that cannot be waived. Refunds, when due, are processed by Dodo Payments, our Merchant of Record, to the original payment method.'],
  ] },
};

const pt = {
  links: { terms: 'Termos', privacy: 'Privacidade', refunds: 'Reembolso', contact: 'Contato' },
  updated: 'Última atualização: 12 de dezembro de 2026',
  buy_final: 'O arquivo é feito para você e entregue na hora, por isso todas as vendas são finais. Ao comprar, você aceita os Termos e a Política de reembolso.',
  terms: { title: 'Termos de uso', desc: 'Os termos que valem quando você usa o Bornflake e compra um certificado de floco de neve.', sections: [
    ['O que é o Bornflake', 'O Bornflake cria a imagem digital de um cristal de neve a partir do clima registrado no local, na data e na hora de um nascimento, junto com um certificado que traz um QR code verificável. É um produto decorativo e comemorativo. O cristal é gerado por um modelo de computador a partir de estimativas históricas do clima e não é uma fotografia nem uma medição científica.'],
    ['Prévia grátis e compra', 'Você pode criar uma prévia sem pagar nada. O arquivo pronto para impressão é vendido em compra única, pelo preço mostrado antes do pagamento. Os impostos, quando existem, já estão incluídos nesse preço.'],
    ['Pagamento', 'Nosso processo de compra é conduzido pelo nosso revendedor online Dodo Payments. A Dodo Payments é a revendedora oficial (Merchant of Record) de todos os nossos pedidos. A Dodo Payments atende as dúvidas ligadas ao pagamento e cuida das devoluções quando a lei exige. Nós nunca vemos nem guardamos os dados do seu cartão.'],
    ['Entrega', 'O produto é um arquivo de imagem digital (PNG, 5400 x 7200 pixels). Ele é gerado e liberado para download logo após a confirmação do pagamento. Nada é enviado pelo correio. A impressão e a moldura ficam por sua conta.'],
    ['Todas as vendas são finais', 'Como cada arquivo é feito sob encomenda e entregue na hora, não oferecemos reembolso. Os detalhes estão na Política de reembolso, que faz parte destes termos.'],
    ['Os dados informados', 'Você é responsável pelo nome, data, hora e local que digitar. Confira a prévia gratuita com atenção antes de comprar: o certificado sai exatamente como aparece nela.'],
    ['O que você pode fazer com o arquivo', 'Você pode imprimir o arquivo, emoldurar, exibir e dar de presente, para uso pessoal e não comercial. Não é permitido revender o arquivo ou o desenho, nem apresentá-lo como documento oficial.'],
    ['Único', 'Cada certificado tem um número de série próprio e a forma do cristal fica registrada para não ser emitida duas vezes. O QR code pode ser conferido neste site enquanto o site estiver em operação. Não podemos prometer que o site ficará disponível para sempre.'],
    ['Responsabilidade', 'O serviço é oferecido como está. Na medida em que a lei permite, nossa responsabilidade por qualquer reclamação ligada a uma compra se limita ao valor pago por ela. Nada nestes termos reduz direitos que a lei garante a você e que não podem ser renunciados.'],
    ['Alterações e contato', 'Podemos atualizar estes termos; vale a versão publicada aqui no dia da sua compra. Dúvidas: {email}.'],
  ] },
  privacy: { title: 'Política de privacidade', desc: 'O que o Bornflake faz com os dados de nascimento que você digita e o que ele não guarda.', sections: [
    ['Em resumo', 'Não mantemos um banco de dados das pessoas cujos dados são digitados neste site. O nome, a data, a hora e o local de nascimento são usados uma única vez para consultar o clima e desenhar o certificado.'],
    ['O que tratamos', 'O nome, a data, a hora e a cidade de nascimento que você informa são enviados ao nosso servidor para criar a prévia e o certificado. As coordenadas da cidade e a data são enviadas a um serviço de arquivo climático (Open-Meteo) para ler o clima. O nome não é enviado a esse serviço.'],
    ['O que fica no QR code', 'O certificado precisa ser verificável sem banco de dados, por isso o próprio QR code contém o nome, a data, a hora e o local impressos no certificado, protegidos por uma assinatura digital. Qualquer pessoa que escanear o QR code impresso consegue ler esses mesmos dados. Lembre-se disso ao compartilhar fotos do certificado.'],
    ['O que guardamos', 'Para cada certificado vendido guardamos uma curta impressão digital técnica da forma do cristal e o número do certificado, para que o mesmo cristal nunca seja emitido duas vezes. Esse registro não contém nome, data nem local.'],
    ['Pagamentos', 'Os pagamentos são processados pela Dodo Payments, que atua como revendedora oficial (Merchant of Record) e coleta o e-mail, o país e os dados de pagamento do comprador segundo a política de privacidade dela. Nós não recebemos números de cartão.'],
    ['Hospedagem, cookies e rastreamento', 'O site é hospedado pela Vercel, que mantém registros técnicos comuns, como endereços IP, para segurança e operação. Usamos um cookie para lembrar o seu idioma. Contamos as visitas com o Vercel Web Analytics, que não usa cookies e nos mostra apenas números anônimos e agregados, como páginas vistas e país. Os dados de nascimento que você digita nunca são enviados a ele. Não usamos rastreadores de publicidade. A janela de pagamento carrega scripts da Dodo Payments.'],
    ['Seus direitos e contato', 'Você pode perguntar o que temos sobre você ou pedir a exclusão pelo e-mail {email}. Como não mantemos banco de dados pessoais, na maioria dos casos não há nada guardado para excluir. Para registros de pagamento, fale com a Dodo Payments.'],
  ] },
  refunds: { title: 'Política de reembolso', desc: 'Todas as vendas do Bornflake são finais: o arquivo é feito sob encomenda e entregue na hora.', sections: [
    ['Todas as vendas são finais', 'Cada certificado é gerado para uma pessoa a partir dos dados que você informa e é entregue como arquivo digital no momento em que o pagamento é confirmado. Por isso não oferecemos reembolso, devolução nem troca depois que o arquivo foi entregue.'],
    ['Veja antes de comprar', 'A prévia é grátis e mostra o cristal e o texto exatamente como vão aparecer no certificado. Confira o nome, a data e o local antes de pagar.'],
    ['Entrega imediata', 'Ao concluir a compra você pede que o arquivo digital seja entregue imediatamente e reconhece que, onde a lei prevê direito de arrependimento em compras pela internet, esse direito termina com a entrega do arquivo, na medida em que a lei permite.'],
    ['Se algo der errado do nosso lado', 'Se você pagou e não conseguiu baixar o arquivo, ou se o arquivo veio com defeito, escreva para {email} em até 14 dias com o recibo do pagamento. Vamos entregar o arquivo de novo e, se não conseguirmos entregar um arquivo que funcione, devolvemos o valor pago.'],
    ['Seus direitos legais', 'Esta política não retira nenhum direito que a lei de defesa do consumidor do seu país garante e que não pode ser renunciado. Os reembolsos, quando devidos, são processados pela Dodo Payments, nossa revendedora oficial, na forma de pagamento original.'],
  ] },
};

const es = {
  links: { terms: 'Términos', privacy: 'Privacidad', refunds: 'Reembolsos', contact: 'Contacto' },
  updated: 'Última actualización: 12 de diciembre de 2026',
  buy_final: 'El archivo se crea para ti y se entrega al instante, por eso todas las ventas son finales. Al comprar aceptas los Términos y la Política de reembolsos.',
  terms: { title: 'Términos del servicio', desc: 'Los términos que se aplican cuando usas Bornflake y compras un certificado de copo de nieve.', sections: [
    ['Qué es Bornflake', 'Bornflake crea la imagen digital de un cristal de nieve a partir del clima registrado en el lugar, la fecha y la hora de un nacimiento, junto con un certificado que lleva un código QR verificable. Es un producto decorativo y conmemorativo. El cristal lo genera un modelo informático a partir de estimaciones históricas del clima y no es una fotografía ni una medición científica.'],
    ['Vista previa gratuita y compra', 'Puedes crear una vista previa sin pagar. El archivo listo para imprimir se vende en una compra única, al precio que se muestra antes de pagar. Los impuestos, cuando corresponden, están incluidos en ese precio.'],
    ['Pago', 'Nuestro proceso de compra lo lleva a cabo nuestro revendedor en línea Dodo Payments. Dodo Payments es el comerciante registrado (Merchant of Record) de todos nuestros pedidos. Dodo Payments atiende las consultas relacionadas con el pago y gestiona las devoluciones cuando la ley lo exige. Nunca vemos ni guardamos los datos de tu tarjeta.'],
    ['Entrega', 'El producto es un archivo de imagen digital (PNG, 5400 x 7200 píxeles). Se genera y queda disponible para descargar inmediatamente después de confirmarse el pago. No se envía nada por correo. La impresión y el marco corren por tu cuenta.'],
    ['Todas las ventas son finales', 'Como cada archivo se hace por encargo y se entrega al instante, no ofrecemos reembolsos. Los detalles están en la Política de reembolsos, que forma parte de estos términos.'],
    ['Tus datos', 'Eres responsable del nombre, la fecha, la hora y el lugar que escribes. Revisa con atención la vista previa gratuita antes de comprar: el certificado se produce exactamente como aparece en ella.'],
    ['Qué puedes hacer con el archivo', 'Puedes imprimir el archivo, enmarcarlo, exhibirlo y regalarlo, para uso personal y no comercial. No puedes revender el archivo ni el diseño, ni presentarlo como documento oficial.'],
    ['Único', 'Cada certificado tiene su propio número de serie y la forma del cristal queda registrada para que no se emita dos veces. El código QR se puede comprobar en este sitio mientras el sitio esté en funcionamiento. No podemos prometer que el sitio esté disponible para siempre.'],
    ['Responsabilidad', 'El servicio se ofrece tal como es. En la medida en que la ley lo permite, nuestra responsabilidad por cualquier reclamación relacionada con una compra se limita al importe pagado por ella. Nada en estos términos limita los derechos que la ley te da y a los que no se puede renunciar.'],
    ['Cambios y contacto', 'Podemos actualizar estos términos; se aplica la versión publicada aquí el día de tu compra. Preguntas: {email}.'],
  ] },
  privacy: { title: 'Aviso de privacidad', desc: 'Qué hace Bornflake con los datos de nacimiento que escribes y qué no guarda.', sections: [
    ['En resumen', 'No mantenemos una base de datos de las personas cuyos datos se escriben en este sitio. El nombre, la fecha, la hora y el lugar de nacimiento se usan una sola vez para consultar el clima y dibujar el certificado.'],
    ['Qué tratamos', 'El nombre, la fecha, la hora y la ciudad de nacimiento que escribes se envían a nuestro servidor para crear la vista previa y el certificado. Las coordenadas de la ciudad y la fecha se envían a un servicio de archivo climático (Open-Meteo) para leer el clima. El nombre no se envía a ese servicio.'],
    ['Qué queda en el código QR', 'El certificado debe poder verificarse sin base de datos, por eso el propio código QR contiene el nombre, la fecha, la hora y el lugar impresos en el certificado, protegidos por una firma digital. Cualquier persona que escanee el código QR impreso puede leer esos mismos datos. Tenlo en cuenta al compartir fotos del certificado.'],
    ['Qué guardamos', 'Por cada certificado vendido guardamos una breve huella técnica de la forma del cristal y el número del certificado, para que el mismo cristal no se emita dos veces. Ese registro no contiene nombre, fecha ni lugar.'],
    ['Pagos', 'Los pagos los procesa Dodo Payments, que actúa como comerciante registrado (Merchant of Record) y recoge el correo, el país y los datos de pago del comprador según su propia política de privacidad. No recibimos números de tarjeta.'],
    ['Alojamiento, cookies y seguimiento', 'El sitio está alojado en Vercel, que conserva registros técnicos habituales, como direcciones IP, por seguridad y funcionamiento. Usamos una cookie para recordar tu idioma. Contamos las visitas con Vercel Web Analytics, que no usa cookies y solo nos muestra cifras anónimas y agregadas, como páginas vistas y país. Los datos de nacimiento que escribes nunca se le envían. No usamos rastreadores de publicidad. La ventana de pago carga scripts de Dodo Payments.'],
    ['Tus derechos y contacto', 'Puedes preguntar qué tenemos sobre ti o pedir que se borre escribiendo a {email}. Como no mantenemos una base de datos personal, en la mayoría de los casos no hay nada guardado que borrar. Para los registros de pago, contacta con Dodo Payments.'],
  ] },
  refunds: { title: 'Política de reembolsos', desc: 'Todas las ventas de Bornflake son finales: el archivo se hace por encargo y se entrega al instante.', sections: [
    ['Todas las ventas son finales', 'Cada certificado se genera para una persona a partir de los datos que proporcionas y se entrega como archivo digital en el momento en que se confirma el pago. Por eso no ofrecemos reembolsos, devoluciones ni cambios una vez entregado el archivo.'],
    ['Míralo antes de comprar', 'La vista previa es gratuita y muestra el cristal y el texto exactamente como aparecerán en el certificado. Revisa el nombre, la fecha y el lugar antes de pagar.'],
    ['Entrega inmediata', 'Al completar la compra pides que el archivo digital se entregue de inmediato y reconoces que, donde la ley prevé un derecho de desistimiento en compras en línea, ese derecho termina con la entrega del archivo, en la medida en que la ley lo permite.'],
    ['Si algo falla por nuestra parte', 'Si pagaste y no pudiste descargar el archivo, o el archivo está dañado, escribe a {email} en un plazo de 14 días con el recibo del pago. Te entregaremos el archivo de nuevo y, si no logramos entregar un archivo que funcione, te devolveremos el pago.'],
    ['Tus derechos legales', 'Esta política no elimina ningún derecho que la ley de consumo de tu país te dé y al que no se pueda renunciar. Los reembolsos, cuando corresponden, los procesa Dodo Payments, nuestro comerciante registrado, al método de pago original.'],
  ] },
};

const fr = {
  links: { terms: 'Conditions', privacy: 'Confidentialité', refunds: 'Remboursements', contact: 'Contact' },
  updated: 'Dernière mise à jour : 12 décembre 2026',
  buy_final: 'Le fichier est créé pour vous et livré aussitôt : toutes les ventes sont donc définitives. En achetant, vous acceptez les Conditions et la Politique de remboursement.',
  terms: { title: 'Conditions d\'utilisation', desc: 'Les conditions qui s\'appliquent lorsque vous utilisez Bornflake et achetez un certificat de flocon de neige.', sections: [
    ['Ce qu\'est Bornflake', 'Bornflake crée l\'image numérique d\'un cristal de neige à partir de la météo enregistrée au lieu, à la date et à l\'heure d\'une naissance, accompagnée d\'un certificat portant un code QR vérifiable. C\'est un produit décoratif et commémoratif. Le cristal est généré par un modèle informatique à partir d\'estimations météorologiques historiques ; ce n\'est ni une photographie ni une mesure scientifique.'],
    ['Aperçu gratuit et achat', 'Vous pouvez créer un aperçu gratuitement. Le fichier prêt à imprimer est vendu en un achat unique, au prix affiché avant le paiement. Les taxes, lorsqu\'elles s\'appliquent, sont comprises dans ce prix.'],
    ['Paiement', 'Notre processus de commande est assuré par notre revendeur en ligne Dodo Payments. Dodo Payments est le marchand officiel (Merchant of Record) de toutes nos commandes. Dodo Payments répond aux questions liées au paiement et gère les retours lorsque la loi l\'exige. Nous ne voyons ni ne conservons jamais les données de votre carte.'],
    ['Livraison', 'Le produit est un fichier image numérique (PNG, 5400 x 7200 pixels). Il est généré et mis à disposition en téléchargement dès la confirmation du paiement. Rien n\'est expédié. L\'impression et l\'encadrement sont à votre charge.'],
    ['Toutes les ventes sont définitives', 'Chaque fichier étant réalisé sur commande et livré immédiatement, nous ne proposons pas de remboursement. Les détails figurent dans la Politique de remboursement, qui fait partie des présentes conditions.'],
    ['Vos informations', 'Vous êtes responsable du nom, de la date, de l\'heure et du lieu que vous saisissez. Vérifiez attentivement l\'aperçu gratuit avant d\'acheter : le certificat est produit exactement tel qu\'il y apparaît.'],
    ['Ce que vous pouvez faire du fichier', 'Vous pouvez imprimer le fichier, l\'encadrer, l\'exposer et l\'offrir, pour un usage personnel et non commercial. Vous ne pouvez pas revendre le fichier ou le motif, ni le présenter comme un document officiel.'],
    ['Pièce unique', 'Chaque certificat porte son propre numéro de série et la forme du cristal est enregistrée afin de ne pas être émise deux fois. Le code QR peut être vérifié sur ce site tant que le site est en service. Nous ne pouvons pas promettre que le site restera disponible pour toujours.'],
    ['Responsabilité', 'Le service est fourni en l\'état. Dans la mesure permise par la loi, notre responsabilité pour toute réclamation liée à un achat est limitée au montant payé pour celui-ci. Rien dans ces conditions ne limite les droits que la loi vous accorde et auxquels il est impossible de renoncer.'],
    ['Modifications et contact', 'Nous pouvons mettre à jour ces conditions ; la version applicable est celle publiée ici le jour de votre achat. Questions : {email}.'],
  ] },
  privacy: { title: 'Politique de confidentialité', desc: 'Ce que Bornflake fait des informations de naissance que vous saisissez, et ce qu\'il ne conserve pas.', sections: [
    ['En bref', 'Nous ne tenons aucune base de données des personnes dont les informations sont saisies sur ce site. Le nom, la date, l\'heure et le lieu de naissance servent une seule fois à consulter la météo et à dessiner le certificat.'],
    ['Ce que nous traitons', 'Le nom, la date, l\'heure et la ville de naissance que vous saisissez sont envoyés à notre serveur pour créer l\'aperçu et le certificat. Les coordonnées de la ville et la date sont envoyées à un service d\'archives météo (Open-Meteo) pour lire la météo. Le nom n\'est pas envoyé à ce service.'],
    ['Ce qui reste dans le code QR', 'Le certificat doit pouvoir être vérifié sans base de données : le code QR contient donc lui-même le nom, la date, l\'heure et le lieu imprimés sur le certificat, protégés par une signature numérique. Toute personne qui scanne le code QR imprimé peut lire ces mêmes informations. Pensez-y avant de partager des photos du certificat.'],
    ['Ce que nous conservons', 'Pour chaque certificat vendu, nous conservons une courte empreinte technique de la forme du cristal et le numéro du certificat, afin que le même cristal ne soit jamais émis deux fois. Cet enregistrement ne contient ni nom, ni date, ni lieu.'],
    ['Paiements', 'Les paiements sont traités par Dodo Payments, qui agit comme marchand officiel (Merchant of Record) et collecte l\'e-mail, le pays et les données de paiement de l\'acheteur selon sa propre politique de confidentialité. Nous ne recevons pas les numéros de carte.'],
    ['Hébergement, cookies et suivi', 'Le site est hébergé par Vercel, qui conserve des journaux techniques habituels, comme les adresses IP, pour la sécurité et le fonctionnement. Nous déposons un cookie pour mémoriser votre langue. Nous comptons les visites avec Vercel Web Analytics, qui n\'utilise aucun cookie et ne nous montre que des chiffres anonymes et agrégés, comme les pages vues et le pays. Les informations de naissance que vous saisissez ne lui sont jamais envoyées. Nous n\'utilisons aucun traceur publicitaire. La fenêtre de paiement charge des scripts de Dodo Payments.'],
    ['Vos droits et contact', 'Vous pouvez demander ce que nous détenons à votre sujet ou en demander la suppression à {email}. Comme nous ne tenons pas de base de données personnelles, il n\'y a le plus souvent rien à supprimer. Pour les données de paiement, contactez Dodo Payments.'],
  ] },
  refunds: { title: 'Politique de remboursement', desc: 'Toutes les ventes Bornflake sont définitives : le fichier est réalisé sur commande et livré immédiatement.', sections: [
    ['Toutes les ventes sont définitives', 'Chaque certificat est généré pour une personne à partir des informations que vous fournissez, et livré sous forme de fichier numérique dès la confirmation du paiement. C\'est pourquoi nous ne proposons ni remboursement, ni retour, ni échange une fois le fichier livré.'],
    ['Voyez-le avant d\'acheter', 'L\'aperçu est gratuit et montre le cristal et le texte exactement tels qu\'ils figureront sur le certificat. Vérifiez le nom, la date et le lieu avant de payer.'],
    ['Livraison immédiate', 'En finalisant l\'achat, vous demandez la livraison immédiate du fichier numérique et vous reconnaissez que, lorsque la loi prévoit un droit de rétractation pour les achats en ligne, ce droit prend fin à la livraison du fichier, dans la mesure permise par la loi.'],
    ['En cas de problème de notre côté', 'Si vous avez payé sans pouvoir télécharger le fichier, ou si le fichier est endommagé, écrivez à {email} dans les 14 jours avec votre reçu de paiement. Nous vous livrerons de nouveau le fichier et, si nous ne parvenons pas à fournir un fichier fonctionnel, nous rembourserons votre paiement.'],
    ['Vos droits légaux', 'Cette politique ne supprime aucun droit que la législation sur la consommation de votre pays vous accorde et auquel il est impossible de renoncer. Les remboursements, lorsqu\'ils sont dus, sont traités par Dodo Payments, notre marchand officiel, sur le moyen de paiement d\'origine.'],
  ] },
};

const de = {
  links: { terms: 'AGB', privacy: 'Datenschutz', refunds: 'Erstattung', contact: 'Kontakt' },
  updated: 'Zuletzt aktualisiert: 12. Dezember 2026',
  buy_final: 'Die Datei wird für dich erstellt und sofort geliefert, deshalb sind alle Käufe endgültig. Mit dem Kauf akzeptierst du die Nutzungsbedingungen und die Erstattungsrichtlinie.',
  terms: { title: 'Nutzungsbedingungen', desc: 'Die Bedingungen, die gelten, wenn du Bornflake nutzt und ein Schneeflocken-Zertifikat kaufst.', sections: [
    ['Was Bornflake ist', 'Bornflake erstellt das digitale Bild eines Schneekristalls aus dem Wetter, das am Ort, am Tag und zur Stunde einer Geburt aufgezeichnet wurde, zusammen mit einem Zertifikat mit überprüfbarem QR-Code. Es ist ein dekoratives Erinnerungsprodukt. Der Kristall wird von einem Computermodell aus historischen Wetterschätzungen erzeugt und ist weder eine Fotografie noch eine wissenschaftliche Messung.'],
    ['Kostenlose Vorschau und Kauf', 'Eine Vorschau kannst du kostenlos erstellen. Die druckfertige Datei wird als Einmalkauf zu dem Preis verkauft, der vor der Zahlung angezeigt wird. Steuern sind, soweit sie anfallen, in diesem Preis enthalten.'],
    ['Zahlung', 'Unser Bestellprozess wird von unserem Online-Wiederverkäufer Dodo Payments abgewickelt. Dodo Payments ist der Vertragspartner (Merchant of Record) für alle unsere Bestellungen. Dodo Payments beantwortet Fragen zur Zahlung und bearbeitet Rückgaben, wo das Gesetz sie vorschreibt. Wir sehen und speichern deine Kartendaten nie.'],
    ['Lieferung', 'Das Produkt ist eine digitale Bilddatei (PNG, 5400 x 7200 Pixel). Sie wird unmittelbar nach Bestätigung der Zahlung erzeugt und zum Download bereitgestellt. Es wird nichts verschickt. Druck und Rahmen übernimmst du selbst.'],
    ['Alle Käufe sind endgültig', 'Da jede Datei auf Bestellung angefertigt und sofort geliefert wird, bieten wir keine Erstattung an. Die Einzelheiten stehen in der Erstattungsrichtlinie, die Teil dieser Bedingungen ist.'],
    ['Deine Angaben', 'Du bist für den Namen, das Datum, die Uhrzeit und den Ort verantwortlich, die du eingibst. Prüfe die kostenlose Vorschau sorgfältig vor dem Kauf: Das Zertifikat wird genau so erstellt, wie es dort erscheint.'],
    ['Was du mit der Datei tun darfst', 'Du darfst die Datei drucken, rahmen, ausstellen und verschenken, für den privaten, nicht kommerziellen Gebrauch. Du darfst die Datei oder das Motiv nicht weiterverkaufen und nicht als amtliches Dokument ausgeben.'],
    ['Ein Unikat', 'Jedes Zertifikat hat eine eigene Seriennummer, und die Kristallform wird registriert, damit sie nicht zweimal vergeben wird. Der QR-Code kann auf dieser Website geprüft werden, solange die Website in Betrieb ist. Wir können nicht versprechen, dass die Website für immer verfügbar bleibt.'],
    ['Haftung', 'Der Dienst wird so bereitgestellt, wie er ist. Soweit das Gesetz es zulässt, ist unsere Haftung für Ansprüche im Zusammenhang mit einem Kauf auf den dafür gezahlten Betrag begrenzt. Nichts in diesen Bedingungen schränkt Rechte ein, die dir das Gesetz gibt und auf die nicht verzichtet werden kann.'],
    ['Änderungen und Kontakt', 'Wir können diese Bedingungen aktualisieren; es gilt die Fassung, die am Tag deines Kaufs hier veröffentlicht ist. Fragen: {email}.'],
  ] },
  privacy: { title: 'Datenschutzhinweis', desc: 'Was Bornflake mit den eingegebenen Geburtsdaten macht und was es nicht speichert.', sections: [
    ['Kurz gesagt', 'Wir führen keine Datenbank über die Personen, deren Daten auf dieser Website eingegeben werden. Name, Datum, Uhrzeit und Ort der Geburt werden einmal verwendet, um das Wetter abzurufen und das Zertifikat zu zeichnen.'],
    ['Was wir verarbeiten', 'Name, Datum, Uhrzeit und Geburtsstadt, die du eingibst, werden an unseren Server gesendet, um die Vorschau und das Zertifikat zu erstellen. Die Koordinaten der Stadt und das Datum werden an einen Wetterarchivdienst (Open-Meteo) gesendet, um das Wetter abzurufen. Der Name wird nicht an diesen Dienst gesendet.'],
    ['Was im QR-Code bleibt', 'Das Zertifikat muss ohne Datenbank überprüfbar sein. Deshalb enthält der QR-Code selbst den Namen, das Datum, die Stunde und den Ort, die auf dem Zertifikat stehen, geschützt durch eine digitale Signatur. Wer den gedruckten QR-Code scannt, kann genau diese Angaben lesen. Denke daran, wenn du Fotos des Zertifikats teilst.'],
    ['Was wir speichern', 'Für jedes verkaufte Zertifikat speichern wir einen kurzen technischen Fingerabdruck der Kristallform und die Zertifikatsnummer, damit derselbe Kristall nie zweimal vergeben wird. Dieser Eintrag enthält weder Namen noch Datum noch Ort.'],
    ['Zahlungen', 'Zahlungen werden von Dodo Payments abgewickelt. Dodo Payments handelt als Vertragspartner (Merchant of Record) und erhebt E-Mail, Land und Zahlungsdaten des Käufers nach seiner eigenen Datenschutzerklärung. Wir erhalten keine Kartennummern.'],
    ['Hosting, Cookies und Tracking', 'Die Website wird von Vercel gehostet, das übliche technische Protokolle wie IP-Adressen für Sicherheit und Betrieb führt. Wir setzen ein Cookie, um deine Sprache zu merken. Wir zählen Besuche mit Vercel Web Analytics, das keine Cookies setzt und uns nur anonyme, zusammengefasste Zahlen wie aufgerufene Seiten und Land zeigt. Die eingegebenen Geburtsdaten werden nie dorthin gesendet. Wir verwenden keine Werbe-Tracker. Das Zahlungsfenster lädt Skripte von Dodo Payments.'],
    ['Deine Rechte und Kontakt', 'Du kannst unter {email} Auskunft darüber verlangen, was wir über dich gespeichert haben, oder die Löschung beantragen. Da wir keine Personendatenbank führen, ist in den meisten Fällen nichts gespeichert, was gelöscht werden könnte. Für Zahlungsdaten wende dich an Dodo Payments.'],
  ] },
  refunds: { title: 'Erstattungsrichtlinie', desc: 'Alle Bornflake-Käufe sind endgültig: Die Datei wird auf Bestellung erstellt und sofort geliefert.', sections: [
    ['Alle Käufe sind endgültig', 'Jedes Zertifikat wird aus deinen Angaben für eine Person erzeugt und als digitale Datei in dem Moment geliefert, in dem die Zahlung bestätigt ist. Deshalb bieten wir nach der Lieferung der Datei keine Erstattung, keine Rückgabe und keinen Umtausch an.'],
    ['Vor dem Kauf ansehen', 'Die Vorschau ist kostenlos und zeigt den Kristall und den Text genau so, wie sie auf dem Zertifikat erscheinen. Bitte prüfe Namen, Datum und Ort, bevor du zahlst.'],
    ['Sofortige Lieferung', 'Mit dem Abschluss des Kaufs verlangst du die sofortige Lieferung der digitalen Datei und nimmst zur Kenntnis, dass ein gesetzliches Widerrufsrecht bei Online-Käufen, wo es besteht, mit der Lieferung der Datei erlischt, soweit das Gesetz dies zulässt.'],
    ['Wenn bei uns etwas schiefgeht', 'Wenn du bezahlt hast und die Datei nicht herunterladen konntest oder die Datei beschädigt ist, schreibe innerhalb von 14 Tagen mit deinem Zahlungsbeleg an {email}. Wir liefern die Datei erneut, und wenn wir keine funktionierende Datei liefern können, erstatten wir deine Zahlung.'],
    ['Deine gesetzlichen Rechte', 'Diese Richtlinie nimmt dir keine Rechte, die dir das Verbraucherrecht deines Landes gibt und auf die nicht verzichtet werden kann. Fällige Erstattungen werden von Dodo Payments, unserem Vertragspartner, auf die ursprüngliche Zahlungsart geleistet.'],
  ] },
};

const it = {
  links: { terms: 'Termini', privacy: 'Privacy', refunds: 'Rimborsi', contact: 'Contatti' },
  updated: 'Ultimo aggiornamento: 12 dicembre 2026',
  buy_final: 'Il file viene creato per te e consegnato subito, perciò tutte le vendite sono definitive. Acquistando accetti i Termini e la Politica di rimborso.',
  terms: { title: 'Termini di servizio', desc: 'I termini che si applicano quando usi Bornflake e acquisti un certificato del fiocco di neve.', sections: [
    ['Che cos\'è Bornflake', 'Bornflake crea l\'immagine digitale di un cristallo di neve a partire dal meteo registrato nel luogo, nella data e nell\'ora di una nascita, insieme a un certificato con un codice QR verificabile. È un prodotto decorativo e commemorativo. Il cristallo è generato da un modello informatico a partire da stime meteorologiche storiche e non è una fotografia né una misurazione scientifica.'],
    ['Anteprima gratuita e acquisto', 'Puoi creare un\'anteprima gratuitamente. Il file pronto per la stampa è venduto con un acquisto unico, al prezzo mostrato prima del pagamento. Le imposte, dove previste, sono comprese in quel prezzo.'],
    ['Pagamento', 'Il nostro processo d\'ordine è gestito dal nostro rivenditore online Dodo Payments. Dodo Payments è il venditore ufficiale (Merchant of Record) di tutti i nostri ordini. Dodo Payments risponde alle richieste relative al pagamento e gestisce i resi dove la legge li richiede. Non vediamo né conserviamo mai i dati della tua carta.'],
    ['Consegna', 'Il prodotto è un file immagine digitale (PNG, 5400 x 7200 pixel). Viene generato e reso disponibile per il download subito dopo la conferma del pagamento. Non viene spedito nulla. Stampa e cornice sono a tuo carico.'],
    ['Tutte le vendite sono definitive', 'Poiché ogni file è realizzato su ordinazione e consegnato subito, non offriamo rimborsi. I dettagli sono nella Politica di rimborso, che fa parte di questi termini.'],
    ['I tuoi dati', 'Sei responsabile del nome, della data, dell\'ora e del luogo che inserisci. Controlla con attenzione l\'anteprima gratuita prima di acquistare: il certificato viene prodotto esattamente come appare lì.'],
    ['Che cosa puoi fare con il file', 'Puoi stampare il file, incorniciarlo, esporlo e regalarlo, per uso personale e non commerciale. Non puoi rivendere il file o il disegno, né presentarlo come documento ufficiale.'],
    ['Pezzo unico', 'Ogni certificato ha un proprio numero di serie e la forma del cristallo viene registrata perché non sia emessa due volte. Il codice QR può essere verificato su questo sito finché il sito è in funzione. Non possiamo promettere che il sito resterà disponibile per sempre.'],
    ['Responsabilità', 'Il servizio è fornito così com\'è. Nei limiti consentiti dalla legge, la nostra responsabilità per qualsiasi reclamo legato a un acquisto è limitata all\'importo pagato per esso. Nulla in questi termini limita i diritti che la legge ti riconosce e ai quali non si può rinunciare.'],
    ['Modifiche e contatti', 'Possiamo aggiornare questi termini; vale la versione pubblicata qui il giorno del tuo acquisto. Domande: {email}.'],
  ] },
  privacy: { title: 'Informativa sulla privacy', desc: 'Che cosa fa Bornflake con i dati di nascita che inserisci e che cosa non conserva.', sections: [
    ['In breve', 'Non teniamo un database delle persone i cui dati vengono inseriti in questo sito. Il nome, la data, l\'ora e il luogo di nascita sono usati una sola volta per consultare il meteo e disegnare il certificato.'],
    ['Che cosa trattiamo', 'Il nome, la data, l\'ora e la città di nascita che inserisci vengono inviati al nostro server per creare l\'anteprima e il certificato. Le coordinate della città e la data vengono inviate a un servizio di archivio meteo (Open-Meteo) per leggere il meteo. Il nome non viene inviato a quel servizio.'],
    ['Che cosa resta nel codice QR', 'Il certificato deve poter essere verificato senza database, perciò il codice QR contiene il nome, la data, l\'ora e il luogo stampati sul certificato, protetti da una firma digitale. Chiunque scansioni il codice QR stampato può leggere quegli stessi dati. Tienilo presente quando condividi foto del certificato.'],
    ['Che cosa conserviamo', 'Per ogni certificato venduto conserviamo una breve impronta tecnica della forma del cristallo e il numero del certificato, così lo stesso cristallo non viene mai emesso due volte. Quel registro non contiene nome, data né luogo.'],
    ['Pagamenti', 'I pagamenti sono elaborati da Dodo Payments, che agisce come venditore ufficiale (Merchant of Record) e raccoglie l\'e-mail, il paese e i dati di pagamento dell\'acquirente secondo la propria informativa sulla privacy. Non riceviamo i numeri delle carte.'],
    ['Hosting, cookie e tracciamento', 'Il sito è ospitato da Vercel, che conserva i normali registri tecnici, come gli indirizzi IP, per sicurezza e funzionamento. Impostiamo un cookie per ricordare la tua lingua. Contiamo le visite con Vercel Web Analytics, che non usa cookie e ci mostra solo numeri anonimi e aggregati, come le pagine viste e il paese. I dati di nascita che inserisci non gli vengono mai inviati. Non usiamo tracciatori pubblicitari. La finestra di pagamento carica script di Dodo Payments.'],
    ['I tuoi diritti e contatti', 'Puoi chiedere che cosa conserviamo su di te o richiederne la cancellazione scrivendo a {email}. Poiché non teniamo un database personale, nella maggior parte dei casi non c\'è nulla da cancellare. Per i dati di pagamento, contatta Dodo Payments.'],
  ] },
  refunds: { title: 'Politica di rimborso', desc: 'Tutte le vendite Bornflake sono definitive: il file è realizzato su ordinazione e consegnato subito.', sections: [
    ['Tutte le vendite sono definitive', 'Ogni certificato viene generato per una persona a partire dai dati che fornisci ed è consegnato come file digitale nel momento in cui il pagamento è confermato. Per questo non offriamo rimborsi, resi né cambi dopo la consegna del file.'],
    ['Guardalo prima di acquistare', 'L\'anteprima è gratuita e mostra il cristallo e il testo esattamente come appariranno sul certificato. Controlla il nome, la data e il luogo prima di pagare.'],
    ['Consegna immediata', 'Completando l\'acquisto chiedi la consegna immediata del file digitale e riconosci che, dove la legge prevede un diritto di recesso per gli acquisti online, tale diritto termina con la consegna del file, nei limiti consentiti dalla legge.'],
    ['Se qualcosa va storto da parte nostra', 'Se hai pagato e non sei riuscito a scaricare il file, oppure il file è danneggiato, scrivi a {email} entro 14 giorni con la ricevuta del pagamento. Ti consegneremo di nuovo il file e, se non riusciamo a consegnare un file funzionante, rimborseremo il pagamento.'],
    ['I tuoi diritti di legge', 'Questa politica non elimina alcun diritto che la normativa a tutela dei consumatori del tuo paese ti riconosce e al quale non si può rinunciare. I rimborsi, quando dovuti, sono elaborati da Dodo Payments, il nostro venditore ufficiale, sul metodo di pagamento originale.'],
  ] },
};

const LEGAL = { en, pt, es, fr, de, it };

// With PayPal we are the seller ourselves (no reseller in between), so three paragraphs differ.
const PAYPAL = {
 "en": [
  "We sell the certificate ourselves and take payment through PayPal. PayPal processes the payment under its own terms; you can pay with a PayPal account or, where PayPal offers it, with a card. We never see or store your card details.",
  "Payments are processed by PayPal, which collects the buyer's name, email, country and payment details under its own privacy policy. We receive a confirmation of the payment, with the buyer's name and email, but no card numbers.",
  "This policy does not remove any right that the consumer law of your country gives you and that cannot be waived. Refunds, when due, are sent through PayPal to the original payment method."
 ],
 "pt": [
  "Nós mesmos vendemos o certificado e recebemos o pagamento pelo PayPal. O PayPal processa o pagamento segundo os termos dele; você pode pagar com uma conta PayPal ou, onde o PayPal oferecer, com cartão. Nós nunca vemos nem guardamos os dados do seu cartão.",
  "Os pagamentos são processados pelo PayPal, que coleta o nome, o e-mail, o país e os dados de pagamento do comprador segundo a política de privacidade dele. Nós recebemos a confirmação do pagamento, com o nome e o e-mail do comprador, mas não os números do cartão.",
  "Esta política não retira nenhum direito que a lei de defesa do consumidor do seu país garante e que não pode ser renunciado. Os reembolsos, quando devidos, são enviados pelo PayPal para a forma de pagamento original."
 ],
 "es": [
  "Vendemos el certificado nosotros mismos y cobramos a través de PayPal. PayPal procesa el pago según sus propios términos; puedes pagar con una cuenta PayPal o, donde PayPal lo ofrezca, con tarjeta. Nunca vemos ni guardamos los datos de tu tarjeta.",
  "Los pagos los procesa PayPal, que recoge el nombre, el correo, el país y los datos de pago del comprador según su propia política de privacidad. Nosotros recibimos la confirmación del pago, con el nombre y el correo del comprador, pero no los números de la tarjeta.",
  "Esta política no elimina ningún derecho que la ley de consumo de tu país te reconozca y al que no se pueda renunciar. Los reembolsos, cuando correspondan, se envían a través de PayPal al medio de pago original."
 ],
 "fr": [
  "Nous vendons le certificat nous-mêmes et encaissons le paiement via PayPal. PayPal traite le paiement selon ses propres conditions ; vous pouvez payer avec un compte PayPal ou, là où PayPal le propose, par carte. Nous ne voyons ni ne conservons jamais les données de votre carte.",
  "Les paiements sont traités par PayPal, qui collecte le nom, l'e-mail, le pays et les données de paiement de l'acheteur selon sa propre politique de confidentialité. Nous recevons la confirmation du paiement, avec le nom et l'e-mail de l'acheteur, mais pas les numéros de carte.",
  "Cette politique ne supprime aucun droit que la loi de protection des consommateurs de votre pays vous accorde et auquel on ne peut renoncer. Les remboursements, lorsqu'ils sont dus, sont envoyés via PayPal vers le moyen de paiement d'origine."
 ],
 "de": [
  "Wir verkaufen das Zertifikat selbst und nehmen die Zahlung über PayPal entgegen. PayPal wickelt die Zahlung nach seinen eigenen Bedingungen ab; du kannst mit einem PayPal-Konto oder, wo PayPal es anbietet, mit Karte zahlen. Wir sehen und speichern deine Kartendaten nie.",
  "Zahlungen werden von PayPal abgewickelt. PayPal erhebt Name, E-Mail, Land und Zahlungsdaten des Käufers nach seiner eigenen Datenschutzerklärung. Wir erhalten die Zahlungsbestätigung mit Name und E-Mail des Käufers, aber keine Kartennummern.",
  "Diese Richtlinie nimmt dir kein Recht, das dir das Verbraucherrecht deines Landes gibt und auf das nicht verzichtet werden kann. Fällige Erstattungen werden über PayPal auf die ursprüngliche Zahlungsart zurückgezahlt."
 ],
 "it": [
  "Vendiamo noi stessi il certificato e riceviamo il pagamento tramite PayPal. PayPal elabora il pagamento secondo le proprie condizioni; puoi pagare con un conto PayPal o, dove PayPal lo offre, con carta. Non vediamo né conserviamo mai i dati della tua carta.",
  "I pagamenti sono elaborati da PayPal, che raccoglie nome, e-mail, paese e dati di pagamento dell'acquirente secondo la propria informativa sulla privacy. Noi riceviamo la conferma del pagamento, con nome ed e-mail dell'acquirente, ma non i numeri della carta.",
  "Questa politica non elimina alcun diritto che la normativa a tutela dei consumatori del tuo paese ti riconosce e al quale non si può rinunciare. I rimborsi, quando dovuti, sono inviati tramite PayPal al metodo di pagamento originale."
 ]
};
if (require('./provider') === 'paypal') for (const [lang, L] of Object.entries(LEGAL)) {
  L.terms.sections[2][1] = PAYPAL[lang][0]; L.privacy.sections[4][1] = PAYPAL[lang][1]; L.refunds.sections[4][1] = PAYPAL[lang][2];
  for (const pg of ['terms', 'privacy', 'refunds']) for (const sec of L[pg].sections) sec[1] = sec[1].replace(/\b(pela|da|a|A|la|de la) Dodo Payments/g, (_, w) => ({ pela: 'pelo', da: 'do', a: 'o', A: 'O' }[w] || w) + ' PayPal').replace(/Dodo Payments/g, 'PayPal');
}

// Mercado Pago handles buyers in Brazil when it is configured; the payment paragraphs say so.
const MERCADOPAGO = {
 "en": " Buyers in Brazil pay through Mercado Pago instead (card or Pix), which processes the payment and collects the buyer's details under its own terms and privacy policy.",
 "pt": " Compradores no Brasil pagam pelo Mercado Pago (cartão ou Pix), que processa o pagamento e coleta os dados do comprador segundo os termos e a política de privacidade dele.",
 "es": " Los compradores de Brasil pagan a través de Mercado Pago (tarjeta o Pix), que procesa el pago y recoge los datos del comprador según sus propios términos y política de privacidad.",
 "fr": " Les acheteurs au Brésil paient via Mercado Pago (carte ou Pix), qui traite le paiement et collecte les données de l'acheteur selon ses propres conditions et sa politique de confidentialité.",
 "de": " Käufer in Brasilien zahlen stattdessen über Mercado Pago (Karte oder Pix). Mercado Pago wickelt die Zahlung ab und erhebt die Käuferdaten nach seinen eigenen Bedingungen und seiner Datenschutzerklärung.",
 "it": " Gli acquirenti in Brasile pagano tramite Mercado Pago (carta o Pix), che elabora il pagamento e raccoglie i dati dell'acquirente secondo le proprie condizioni e la propria informativa sulla privacy."
};
if (process.env.MERCADOPAGO_ACCESS_TOKEN) for (const [lang, L] of Object.entries(LEGAL)) {
  L.terms.sections[2][1] += MERCADOPAGO[lang]; L.privacy.sections[4][1] += MERCADOPAGO[lang];
}

module.exports = { LEGAL, LEGAL_PAGES: ['terms', 'privacy', 'refunds'] };
