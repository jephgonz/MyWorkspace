<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $rawBarangays = [
            '1-A' => [
                'captain' => 'Arnel Policarpio',
                'kagawad' => [
                    'Pricess T. Alicaway',
                    'Edmund A. Autencio',
                    'Alma D. Gallegos',
                    'Willy E. Bajao',
                    'Leonardo Z. Inid',
                    'Richie S. Gañac',
                    'Juanito D. Aller',
                ],
                'SK CHAIRMAN' => 'Jules F. Mirafelix',
                'TREASURER' => 'Adones B. Duque',
                'SECRETARY' => 'Jovelito F. Duque',
            ],
            '2-A' => [
                'captain' => 'Carlos S. Garcia',
                'kagawad' => [
                    'Kharl Garcia',
                    'Emilee Aranez Suplido',
                    'Julius Salvaleon Garcia',
                    'Jobert Japay Dela Cruz',
                    'Villa Lopiga Gonzales',
                    'Clarife Dongiapon Tapanan',
                    'Teofisto Andrade Galvan Jr.',
                ],
                'SK CHAIRMAN' => 'Jonahan Agustines',
                'TREASURER' => 'Maria Theresa Tanio',
                'SECRETARY' => 'Melissa Languitao',
                'ADMIN' => 'Sheryl Matag',
                'IPMR' => 'Quennie Baron',
            ],
            '3-A' => [
                'captain' => 'Edwin Susada Calustre',
                'kagawad' => [
                    'Ilene Umacob Calustre',
                    'Eduardo Bucao Tombo',
                    'Kristieliza Mae Guino-o Gaite',
                    'Ernesto Ii Newman Macasaet',
                    'Sylvina Odtojan Castañas',
                    'Kristine Karla Tidoy Tombo',
                    'Angelito Yuzon Guino-o',
                ],
                'SK CHAIRMAN' => 'Abegail Gumisad',
                'TREASURER' => 'Evelyn Mango',
                'SECRETARY' => 'Jerie Sucaldito',
            ],
            '4-A' => [
                'captain' => 'Romaranje Nocom',
                'kagawad' => [
                    'Rogelio Sr. Arganda Nocom',
                    'Kimberly Fernandez',
                    'Nora Manligoy Cua',
                    'Marites Andrion Bierneza',
                    'Jan Reusther Cañete Letran',
                    'Desiree Echavez Obregon',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '5-A' => [
                'captain' => 'Gilber Sr. Pasaol Mata',
                'kagawad' => [
                    'Miguel Bana-ay Tahura',
                    'Anthony Delonia Jacaria',
                    'Rowena Hotoy',
                    'Mary Clair Ibuyan Abayon',
                    'Osop Galmac Barani',
                    'Rosario Cherrilyn Tee',
                    'Crisolindo Jr. Tagalog Peñales',
                ],
                'SK CHAIRMAN' => 'Christian Paul Lourden',
                'TREASURER' => 'Loreto Mahinay',
                'SECRETARY' => 'Connie R. Donato',
            ],
            '6-A' => [
                'captain' => 'Jennifer Pilleren Librado',
                'kagawad' => [
                    'Mayette Tagadiad Bulang',
                    'Ira Delos Reyes',
                    'Allan Olaer',
                    'Charilyn Librado',
                    'Arlene Cunahap',
                    'Khalid Mala',
                    'Natividad Soliva',
                ],
                'SK CHAIRMAN' => 'Kylla J. Erecillo',
                'TREASURER' => 'Wilson C. Arapo',
                'SECRETARY' => 'Mary Precie Aseoche',
            ],
            '7-A' => [
                'captain' => 'Michael John Orilla',
                'kagawad' => [
                    'Albert Musico',
                    'Jessle Joy Octaviano',
                    'Raham Apdoro',
                    'Rachel Endraca',
                    'Jayson Libre',
                    'Tritona Ente',
                    'Alex Abines',
                ],
                'SK CHAIRMAN' => 'Vicent Salisi',
                'TREASURER' => 'Eleonor B. Macabenta',
                'SECRETARY' => 'Jirah Bebs Ranes',
                'ADMIN' => 'Alexander Manaopanao',
            ],
            '8-A' => [
                'captain' => 'James Jamison Abadilla',
                'kagawad' => [
                    'Danilo Apuya',
                    'Miguel Awing',
                    'Nelo Dagatan',
                    'Guinevere Tutor',
                    'Gemma Icoy',
                    'Josephine Medel-robertson',
                    'Geofrey Tumala',
                ],
                'SK CHAIRMAN' => 'Crystal Mayola',
                'TREASURER' => 'Donilyn Paclibar',
                'SECRETARY' => 'Emicelle Caasi',
                'ADMIN' => 'Roger Nardo',
            ],
            '9-A' => [
                'captain' => 'Suzette Locson Rodriguez',
                'kagawad' => [
                    'Rodolfo Jr. A. Llubit',
                    'Joseph Hyrish B. Apale',
                    'Shiela D. Nievera',
                    'Christopher B. Calumpang',
                    'Gil C. De Manuel',
                    'John Paul G. Dayanan',
                    'Brandy Allen S. Fuentes',
                ],
                'SK CHAIRMAN' => 'Almaher Bibangon',
                'TREASURER' => 'Shiela V. Senarillos',
                'SECRETARY' => 'Angelika D. Labora',
            ],
            '10-A' => [
                'captain' => 'Mark Anthony Castro Cayetano',
                'kagawad' => [
                    'Luzviminda Mansulodo Borja',
                    'Agustin Cua Almario Jr.',
                    'Marcho Luchavez Ibañez',
                    'Ariane Astronomo Torino',
                    'Christelle May Vergara Samantila',
                    'Romeo Polito Mamontayao',
                    'Cyd Clarence Putong Petalino',
                ],
                'SK CHAIRMAN' => 'Felix Anthony B. Amacio',
                'TREASURER' => 'Rhenne Rhose S. Úrduba',
                'SECRETARY' => 'Katrina Mae S. Cordova',
                'ADMIN' => 'Armando Amancio',
            ],
            '11-B' => [
                'captain' => 'Martinafe Acenas Arabiana',
                'kagawad' => [
                    'Ruth Berador Goncer',
                    'James Jerson Pilapil',
                    'Marites Pajigal Arriba',
                    'Darrel Angelo Birondo',
                    'Alfredo Panganiban Francisco',
                    'Jay Campañano Ibay',
                    'Ofelia Oliveros Sebija',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '12-B' => [
                'captain' => 'Shelyric Cabradillas Tumabang',
                'kagawad' => [
                    'Nelia Cabradillas Tumabang',
                    'Jereme Calongo Rico',
                    'Romulo Cagatin Añasco',
                    'Salvio Danag Amoy',
                    'Teresita Ramos Pacatang',
                    'Marina Navarquez Caballero',
                    'Nelson Marcelo Abella',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '13-B' => [
                'captain' => 'Ronnie Alberina Galan',
                'kagawad' => [
                    'Robert Sr. Cañada Adlawan',
                    'Nora Linao Luchavez',
                    'Teresa Mhe Monton Manabay',
                    'Elsie Grace Aguio Dorado',
                    'Minda Fe Aguilos Gumanid',
                    'Rolando Tequillos Lim',
                    'Shedrick Dayon Balote',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '14-B' => [
                'captain' => 'Genevieve Arcillas',
                'kagawad' => [
                    'Jose Arnel Sermonia Maceda',
                    'Vicente Piñero Cajegas',
                    'Eric Paul Ojagan Aseneta',
                    'Jocelyn Castro Albaran',
                    'Francis Martinez Go',
                    'Nelfa Occeña Abiador',
                    'Freddie Tindoy Pagangpang',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '15-B' => [
                'captain' => 'Reynaldo Roldan Inayangan',
                'kagawad' => [
                    'Rogelio Pedrita Sismar',
                    'Walfrido Revilla Alfonso',
                    'Gaudioso Curdos Hocerada',
                    'Michael Sendan Morial',
                    'Marvin Garcia Camposo',
                    'Brian Abella Badilla',
                    'Edgar Hinghusa Amoguis',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '16-B' => [
                'captain' => 'Benedicto Ramento Jr.',
                'kagawad' => [
                    'Lilibeth Dayca',
                    'Vanessa Gacita',
                    'Mabel Ramento',
                    'Lowell Yasay Jr.',
                    'Charles Warren Chang',
                    'Alan Zamora',
                    'Virgie Acuzar',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '17-B' => [
                'captain' => 'Jose L. Gamolo',
                'kagawad' => [
                    'Edgar D. Pili',
                    'Pepe J. Duo',
                    'Benjamin C. Placa',
                    'Lorna R. Mercadal',
                    'Crisologo V. Bitacura',
                    'Joselyn M. Lu',
                    'Andrea V. Tac-an',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '18-B' => [
                'captain' => 'Whelma L. Lozada',
                'kagawad' => [
                    'Dennis A. Limbo',
                    'Christopher T. Ojales',
                    'Melanio J. P. Raz Ii',
                    'Gladys G. I. Tan',
                    'Katreena R. L. Dela Cruz',
                    'Edmon M. Cuizon',
                    'Janry D. L. Lozada',
                ],
                'SK CHAIRMAN' => 'Byzza Limbo',
                'TREASURER' => 'Lloyd Villanueva',
                'SECRETARY' => 'Saturnina Mirafuentes',
                'ADMIN' => 'Grace Cajoles',
            ],
            '19-B' => [
                'captain' => 'Loreto Gales Nicolas',
                'kagawad' => [
                    'Eloisa Joyce Floresta Militar',
                    'Darwin Joro-joro',
                    'Mercedita Eroy Albiso',
                    'Jenny Ann Monreal Nicolas',
                    'Joel Quiño Jesura',
                    'Dennis Cadano Barao',
                    'Barrie Cagas Sobrecarey',
                ],
                'SK CHAIRMAN' => 'Ruben Lo',
                'TREASURER' => 'Julita Baugbog',
                'SECRETARY' => 'Mary Antonette Arbole',
                'ADMIN' => 'Benito Viray',
            ],
            '20-B' => [
                'captain' => 'Eduardo Jose Vergara',
                'kagawad' => [
                    'Ricardo G. Peligrino',
                    'Gina D. Murillo',
                    'Antonio D. Acosta',
                    'Rogene Mae L. Luspo',
                    'Jennifer Diliman C. Canda',
                    'Hannibal R. Dael',
                    'Rogelio S. Libre',
                ],
                'SK CHAIRMAN' => 'Maxine Kate Tabuco',
                'TREASURER' => 'Ana Oberes',
                'SECRETARY' => 'Carmelita Maningo',
            ],
            '21-C' => [
                'captain' => 'Joenard A. Gabrillo',
                'kagawad' => [
                    'Lucilo Caagay',
                    'Harrish Ratag',
                    'Gervacio Polinio Jr.',
                    'Angel Grace Dayola',
                    'Jainal Ainin',
                    'Ferdinand Alegada',
                    'Nora Ambray',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '22-C' => [
                'captain' => 'Phillip Roy Pansoy',
                'kagawad' => [
                    'Fortunato Lacaran',
                    'Rogil Rosello',
                    'Rogelio Cabanting',
                    'Romero Niduelan',
                    'Michel Biscocho',
                    'Dominador Cabingue',
                    'Helver Mae Ramones',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
                'ADMIN' => 'Noemi Jamero',
            ],
            '23-C' => [
                'captain' => 'Johaina Usman',
                'kagawad' => [
                    'Amron Walid Palawan',
                    'Norane Maca-alang',
                    'Mamerto Cadungog',
                    'Bationg Mohamad',
                    'Fatima Lao',
                    'Zainodin Mamosaga',
                    'Jasmin Bucay',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
                'ADMIN' => 'Alimodin Wating Usman',
            ],
            '24-C' => [
                'captain' => 'Jupiter Jorgio Jr.',
                'kagawad' => [
                    'Ryan Bautista',
                    'Lito Casquejo',
                    'Rowena Galo',
                    'Christian Elicor',
                    'Alicia Solarte',
                    'Diosnesio Jr. Pilones',
                    'Ester Arro',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '25-C' => [
                'captain' => 'Lito Maquiling',
                'kagawad' => [
                    'Francis Lauro Feliciano',
                    'Charmine Palero',
                    'Emelda Ferrer',
                    'Richard Bryce Alegata',
                    'Alvin Galon',
                    'Ronald Velenzona Sr.',
                    'Josephine Balmori',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '26-C' => [
                'captain' => 'Eddie Ilao',
                'kagawad' => [
                    'Evangeline Batara',
                    'Marlon Bondas',
                    'Joen Loreto',
                    'Kamar Alawaddin',
                    'Alvin Mendiola',
                    'Edgardo Inzon',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '27-C' => [
                'captain' => 'Robert Mendoza',
                'kagawad' => [
                    'Micheal Cabel',
                    'Aurora Escasinas',
                    'Anselma Manuel',
                    'Mary Ann Rivera',
                    'Anabel Lungay',
                    'Leo Garcia Sr.',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '28-C' => [
                'captain' => 'Nelliegar Unciano',
                'kagawad' => [
                    'Jessirit Marces',
                    'Eva Macas',
                    'Reina Fuentes',
                    'Henry Tan',
                    'Juanito Pervandos Jr.',
                    'Benford Sabrido',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '29-C' => [
                'captain' => 'Maria Estrella S. Ong',
                'kagawad' => [
                    'Ma. Luisa Ong',
                    'Mary Rose Grace Kelly Pamplona',
                    'Charity Dingo',
                    'Joseph Jara',
                    'Raul Codilan',
                    'Wilson Buhian Jr.',
                    'Eddie Fuentes',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '30-C' => [
                'captain' => 'Fidelo Almirante',
                'kagawad' => [
                    'Teresita Almirante',
                    'Gina Alforque',
                    'Michael Brian Melgazo',
                    'Marilyn Campugan',
                    'Belsam Lomboy',
                    'Ma. Angelica Fernandez',
                    'Annezyl Santiago',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '31-D' => [
                'captain' => 'Norma Napalan Caballero',
                'kagawad' => [
                    'Ria Alpos Rapal',
                    'Ervin Paul Liston Enemenzo',
                    'Olivia Dajas Pino-on',
                    'Cleo Jr. Elnar Jabilles',
                    'Vengie Pacabis Alito',
                    'Jerry Salas Bato',
                    'Jason Vincent Abadilla Cualquera',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
                'ADMIN' => 'Reggie Gaslang',
            ],
            '32-D' => [
                'captain' => 'Rolando Sr. Raril Bantayan',
                'kagawad' => [
                    'Allen Ramillete Bantayan',
                    'Noel Silva Lomanta',
                    'Susan Mangaya-ay Bantayan',
                    'Angel Tipudan Bantayan',
                    'Edwin Canceco Amigo',
                    'Wenita Carpe Mangaya-ay',
                    'Frankie Gerilla Bisquera',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '33-D' => [
                'captain' => 'Wilfredo Manligas Moscare',
                'kagawad' => [
                    'Bhen Ayk Omandam Delgado',
                    'Isagani Dequit Rogando',
                    'Welyn Andao Moscare',
                    'Hilario Pagaduan Orillo',
                    'Elmer Sr. Villaflores Villares',
                    'Leslie Sangkula Mamaril',
                    'Ryan Nebril Briones',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '34-D' => [
                'captain' => 'Erlan T. Guevara',
                'kagawad' => [
                    'Eileen Khlair G. Guevara',
                    'Maricon T. Bonsubre',
                    'Frankie S. Abellana',
                    'Ellen S. Sunico',
                    'Elizabeth A. Gala',
                    'Edmundo P. Mamaril',
                    'Marjoren D. De Leon',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '35-D' => [
                'captain' => 'George Ung Balite',
                'kagawad' => [
                    'Lilian Ganceña Balite',
                    'Merelyn Alabata Gurang',
                    'Myrna Ponferrada',
                    'Ruel Dumdum Lim',
                    'Gemma Niez Clarabal',
                    'Eric John Bondaon Uy',
                    'Analie Pequit Serencio',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '36-D' => [
                'captain' => 'Anita Calvez Bonjoc',
                'kagawad' => [
                    'Arturo Estrera Bonjoc',
                    'Bryan Soriano',
                    'Vincent Ramos Lozano',
                    'Reynaldo Dagacdac Gales',
                    'Emelda Magtahos Reyes',
                    'Meriam Motiva Ranain',
                    'William Jr. Adao Uy',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '37-D' => [
                'captain' => 'Prime S. Atillo',
                'kagawad' => [
                    'Danilo J. Matiom',
                    'Dexter S. Polo',
                    'Loveroy M. Avisado',
                    'Anthony L. Dila',
                    'Joseph S. Atillo',
                    'Ritche J. Hernando',
                    'Alvie C. Vitacion',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
                'ADMIN' => '',
            ],
            '38-D' => [
                'captain' => 'Mila P. Arabis',
                'kagawad' => [
                    'Helen A. Homol',
                    'Glenn C. Almerez',
                    'Marife M. Baslan',
                    'Christopher G. Zarsosa',
                    'Norberto L. Fudalan',
                    'Merian H. Biongan',
                    'Christopher Arabis Ii',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            '39-D' => [
                'captain' => 'Gary Barriga',
                'kagawad' => [
                    'Circio Aceron Bajao',
                    'Reynaldo Arañas',
                    'Joselito Jr. Tarranza',
                    'Lorry Otacan Boiser',
                    'Joven Ansag Clarde',
                    'Catherine Labandero Naya',
                    'Juvy Urmenita Bas',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
                'ADMIN' => '',
            ],
            '40-D' => [
                'captain' => 'Felizardo Delgado Villacampa',
                'kagawad' => [
                    'Robert Manansala Villacampa',
                    'Baby Jane Trinidad Rincal',
                    'Amalyn Casilao Algabre',
                    'Venancia Ocho Resuta',
                    'Jesus Ocho Pepito',
                    'Geonila Cobol Panio',
                    'Pepito Padernal Pacifico',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => '',
                'SECRETARY' => '',
            ],
            'Bago Aplaya' => [
                'captain' => 'Marlon Campos',
                'kagawad' => [
                    'Munap Imbas',
                    'Eula Albano',
                    'Jaime Lopez',
                    'Buenaventura Jagutin',
                    'Luis Bustamante',
                    'Guillermo Bustamante',
                    'Marivic Barcenas',
                ],
                'SK CHAIRMAN' => 'Jeslie Suaga',
                'TREASURER' => 'Pearlyn B. Rojo',
                'SECRETARY' => 'Adrian L. Alagabon',
                'ADMIN' => 'Evangeline Lopez',
            ],
            'Bago Gallera' => [
                'captain' => 'Rey Gervacio',
                'kagawad' => [
                    'Warlito Lao',
                    'Rodjun Albarando',
                    'Rolando Vargas',
                    'Leo Candones',
                    'Rosalyn Peña',
                    'Roy Mainopas',
                    'Wilson Bustamante',
                ],
                'SK CHAIRMAN' => 'Rhea Mae Gervacio',
                'TREASURER' => 'Rhia C. Rivera',
                'SECRETARY' => 'Ma. Filipina A. Taisa',
                'ADMIN' => 'Samie C. Espinosa',
            ],
            'Baliok' => [
                'captain' => 'Ricky Liparanon',
                'kagawad' => [
                    'Antonio Tinasas',
                    'Bembot Crisologo',
                    'Anna Arado',
                    'Eric Apatan',
                    'Ramon Parba',
                    'Precy Bandal',
                    'Emilio Molina',
                ],
                'SK CHAIRMAN' => 'Aryll Ann Arado',
                'TREASURER' => 'Sherlyn Arbuis',
                'SECRETARY' => 'Lolita Marin',
                'IPMR' => 'Jomar Blanco',
            ],
            'Bucana' => [
                'captain' => 'Robert Olan-olan',
                'kagawad' => [
                    'Allan Linao',
                    'Celso Tizon',
                    'Rhea Olan-olan',
                    'Roselia Panao',
                    'Ruthy Gementiza',
                    'Muammar Trajera',
                    'Randy Ponteras',
                ],
                'SK CHAIRMAN' => '',
                'TREASURER' => 'Niña Camenade',
                'SECRETARY' => 'Terrence Joseph Gatasan',
                'ADMIN' => 'Ronald Delos Santos',
                'IPMR' => 'Ceferino Jay Gurrea',
            ],
            'Catalunan Grande' => [
                'captain' => 'January Duterte',
                'kagawad' => [
                    'Rodolfo Abella',
                    'Leopoldo Aquino',
                    'Editha Caasi',
                    'Michael Vincent De Hitta',
                    'Desiderio Lopez',
                    'Maria Chrytel Macahig',
                    'Vicente Morata',
                ],
                'SK CHAIRMAN' => 'Daniela Arape',
                'TREASURER' => 'Guadalope Magallanes',
                'SECRETARY' => 'Abegail Gie Flores',
                'IPMR' => 'Thelma Gapang',
            ],
            'Catalunan Pequeño' => [
                'captain' => 'Rodrigo Tangaro',
                'kagawad' => [
                    'Nicolas Jr. Nabasca',
                    'Eric Raganas',
                    'Marichiel Baguilod',
                    'Kimwell Boy Torres',
                    'Rene Generalao',
                    'Dario Dano',
                    'Rhodissa Ladesma',
                ],
                'SK CHAIRMAN' => 'Dave John Renoy',
                'TREASURER' => 'Dinah Renden',
                'SECRETARY' => 'Maricel Reguita',
                'ADMIN' => 'Shiela Mae Roselia',
                'IPMR' => 'Datu Eduardo Nore',
            ],
            'Dumoy' => [
                'captain' => 'Jessie Mar Culaste',
                'kagawad' => [
                    'Judith P. Cabasan',
                    'Arlene D. Adlawan',
                    'Artemjohn Maynard G. Mandalupe',
                    'Nanette C. Badad',
                    'Erwin Ian V. Baclaan',
                    'Neri A. Marangay',
                    'Fidel F. Masalunga',
                ],
                'SK CHAIRMAN' => 'Azidyana Mandalupe',
                'TREASURER' => 'Efimina Corasero',
                'SECRETARY' => 'Belinda Villanueva',
            ],
            'Langub' => [
                'captain' => 'Leilanie Bacalso',
                'kagawad' => [
                    'Sara Bacus',
                    'Robert Julom',
                    'Evelyn Villegas',
                    'Erlinda Oyo-a',
                    'Diomedes Lucob',
                    'Venencio Bajenting',
                    'Bernie Pepito',
                ],
                'SK CHAIRMAN' => 'Marlou L. Mercado',
                'TREASURER' => 'Shiela Arecina',
                'SECRETARY' => 'Joinede Bajenting',
            ],
            'Ma-a' => [
                'captain' => 'Pacito Jr. Cañete',
                'kagawad' => [
                    'Ken Brian De Leon',
                    'Lyndon Banzon',
                    'Maan Laud',
                    'Elfred Corias',
                    'Lope Calotes',
                    'Joe Bacruya',
                    'Dante Briones',
                ],
                'SK CHAIRMAN' => 'Jerico L. Empasis',
                'TREASURER' => 'Zheirra L. Varquez',
                'SECRETARY' => 'Raul Emmanuel V. Denosta',
            ],
            'Magtuod' => [
                'captain' => 'Jamie Gorre',
                'kagawad' => [
                    'Dolores Batulat',
                    'Alfredo Batulat',
                    'Eric Gorre',
                    'Kile Ramos',
                    'Deodita Cuizon',
                    'Ricky Lamela',
                    'Joel Hepgano',
                ],
                'SK CHAIRMAN' => 'Christian Mahidlawon',
                'TREASURER' => 'Racquel D. Hepgano',
                'SECRETARY' => 'Michelle Grace Ilagan',
            ],
            'Matina Aplaya' => [
                'captain' => 'Nestor Cirunay',
                'kagawad' => [
                    'Jerry Lumapac',
                    'Francisco Jr. Bonguyan',
                    'Sharon Mae Castro',
                    'Timoteo Flores',
                    'Dan Reponte',
                    'Jimmy Poliquit',
                    'Allan Javier',
                ],
                'SK CHAIRMAN' => 'Mailene Poliquit',
                'TREASURER' => 'Shiela Mae Durante',
                'SECRETARY' => 'Lyza Mae Aguilar',
                'ADMIN' => '',
            ],
            'Matina Crossing' => [
                'captain' => 'Joel Santes',
                'kagawad' => [
                    'Cindy Colina',
                    'Ike Yuson',
                    'Lorence Cañada',
                    'Vince Amado Bacon',
                    'Joel Ancheta',
                    'Rosita Basilio',
                    'Alexander Anduyan',
                ],
                'SK CHAIRMAN' => 'Julz Villafuerte',
                'TREASURER' => 'Praxedes Sedurifa',
                'SECRETARY' => 'Leonardo Villafuerte',
                'ADMIN' => 'Elvie Sabalande',
            ],
            'Matina Pangi' => [
                'captain' => 'Benjamin Badon',
                'kagawad' => [
                    'Carmelo Arana',
                    'Riegan Jose',
                    'Oñeil Pareñas',
                    'Dionie Caminse',
                    'Jerson Bitacura',
                    'Adan Alforque',
                    'Percival Berongoy',
                ],
                'SK CHAIRMAN' => 'Gwyn Rose Ann Clemen',
                'TREASURER' => 'Dexyma Robillo',
                'SECRETARY' => 'Gwen Nicole Pabalate',
            ],
            'Talomo Proper' => [
                'captain' => 'Rene Alexis Villarente',
                'kagawad' => [
                    'Leonilo Jr. Dulla',
                    'Cristoffer Nil Abellera',
                    'Rosalia Cantoja-espejo',
                    'Rizza Blanco',
                    'Marcelino Bernadas',
                    'Joel Juegos',
                    'Hermoso Matuguinas',
                ],
                'SK CHAIRMAN' => 'Katrina Bariñar',
                'TREASURER' => 'Jeanette Obido',
                'SECRETARY' => 'Angelie Manangkil',
                'ADMIN' => 'Joyen Mataflorida',
                'IPMR' => 'Datu Larry Cabaguio',
            ],
        ];

        // Ensure new subgroups exist in helpdesk_christmas_card_subgroups
        $subgroupsToAdd = ['SK CHAIRMAN', 'TREASURER', 'SECRETARY', 'ADMIN', 'IPMR'];
        foreach ($subgroupsToAdd as $subgroupName) {
            $exists = DB::table('helpdesk_christmas_card_subgroups')
                ->where('category_value', 'barangay')
                ->where('name', $subgroupName)
                ->exists();
            if (! $exists) {
                $maxSort = (int) DB::table('helpdesk_christmas_card_subgroups')
                    ->where('category_value', 'barangay')
                    ->max('sort_order');
                DB::table('helpdesk_christmas_card_subgroups')->insert([
                    'category_value' => 'barangay',
                    'name' => $subgroupName,
                    'label' => ucwords(strtolower($subgroupName)),
                    'sort_order' => $maxSort + 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // Load existing recipients to skip duplicates
        $existing = [];
        foreach (DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'barangay')
            ->get(['group_name', 'name']) as $recipient) {
            $existing[$recipient->group_name][$recipient->name] = true;
        }

        $timestamp = now();
        $inserts = [];

        foreach ($rawBarangays as $barangay => $data) {
            // Captain
            if (!empty($data['captain'])) {
                $name = trim($data['captain']);
                if (!isset($existing[$barangay][$name])) {
                    $inserts[] = [
                        'category' => 'barangay',
                        'group_name' => $barangay,
                        'subgroup' => 'Barangay Captain',
                        'name' => $name,
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ];
                }
            }

            // Kagawad
            if (!empty($data['kagawad'])) {
                foreach ($data['kagawad'] as $name) {
                    $name = trim($name);
                    if ($name === '') {
                        continue;
                    }
                    if (!isset($existing[$barangay][$name])) {
                        $inserts[] = [
                            'category' => 'barangay',
                            'group_name' => $barangay,
                            'subgroup' => 'Barangay Kagawad',
                            'name' => $name,
                            'created_at' => $timestamp,
                            'updated_at' => $timestamp,
                        ];
                    }
                }
            }

            // Other tagged subgroups (SK CHAIRMAN, TREASURER, SECRETARY, ADMIN, IPMR)
            foreach (['SK CHAIRMAN', 'TREASURER', 'SECRETARY', 'ADMIN', 'IPMR'] as $subgroup) {
                if (array_key_exists($subgroup, $data)) {
                    $name = trim($data[$subgroup]);
                    if ($name !== '') {
                        if (!isset($existing[$barangay][$name])) {
                            $inserts[] = [
                                'category' => 'barangay',
                                'group_name' => $barangay,
                                'subgroup' => $subgroup,
                                'name' => $name,
                                'created_at' => $timestamp,
                                'updated_at' => $timestamp,
                            ];
                        }
                    } else {
                        // If subgroup has no name, put the subgroup name as name
                        $name = $subgroup;
                        if (!isset($existing[$barangay][$name])) {
                            $inserts[] = [
                                'category' => 'barangay',
                                'group_name' => $barangay,
                                'subgroup' => $subgroup,
                                'name' => $name,
                                'created_at' => $timestamp,
                                'updated_at' => $timestamp,
                            ];
                        }
                    }
                }
            }
        }

        if ($inserts !== []) {
            DB::table('helpdesk_christmas_card_recipients')->insert($inserts);
        }
    }

    public function down(): void
    {
    }
};
