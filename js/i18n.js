/* Bradley Curve interactive guide. All UI text and content, RU + EN. */

const I18N = {
  ru: {
    docTitle: 'Кривая Брэдли: интерактивный гид по культуре безопасности',
    decimal: ',',
    ui: {
      /* header + nav */
      slogan: 'Экспертиза × Инновации × Результат',
      navCurve: 'Кривая',
      navStages: 'Стадии',
      navEffect: 'Эффект',
      navCases: 'Кейсы',
      navTest: 'Тест',
      menuOpen: 'Меню',
      soundLabel: 'Звук',
      soundOnTitle: 'Выключить звук',
      soundOffTitle: 'Включить звук',
      langLabel: 'Язык',

      /* hero */
      heroKicker: 'Модель зрелости культуры безопасности · DuPont, 1995',
      heroTitle: 'Кривая Брэдли',
      heroLead: 'Четыре стадии зрелости культуры безопасности и то, что на каждой из них делают работники, линейные руководители и высшее руководство. Ведите курсор по кривой, открывайте стадии, проходите тест.',
      heroNote: 'Чем зрелее культура, тем ниже травматизм и тем выше производительность. Это подтверждают публичные кейсы компаний, а не только теория.',
      ctaTest: 'Пройти тест зрелости',
      ctaCurve: 'Изучить кривую',
      scrollHint: 'Листайте',
      heroStats: [
        { prefix: '', num: 4, decimals: 0, suffix: '', label: 'стадии зрелости', note: 'от реактивной до взаимозависимой' },
        { prefix: '−', num: 89, decimals: 0, suffix: '%', label: 'травмы с потерей времени', note: 'Alcoa, 1987–2000' },
        { prefix: '+', num: 45, decimals: 0, suffix: '%', label: 'производительность на сотрудника', note: 'Alcoa, тот же период' },
        { prefix: '', num: 2.2, decimals: 1, suffix: ' €', label: 'отдачи на 1 € профилактики', note: 'исследование ISSA и DGUV' }
      ],

      /* curve block */
      curveKicker: 'Интерактивная кривая',
      curveHeading: 'Две линии, которые идут навстречу',
      curveLead: 'По мере роста зрелости травматизм падает, а производительность и эффективность растут. Наведите курсор на график, чтобы увидеть срез, или выберите стадию.',
      axisY: 'Травматизм',
      axisX: 'Зрелость культуры безопасности',
      axisY2: 'Производительность',
      legendInjury: 'Травматизм',
      legendProd: 'Производительность и эффективность',
      toggleProd: 'Производительность',
      toggleZones: 'Зоны стадий',
      tourPlay: 'Проиграть путь',
      tourStop: 'Остановить',
      scrubHint: 'Ведите курсор по графику',
      scrubHintTouch: 'Коснитесь графика, чтобы выбрать стадию',
      readoutInjury: 'Травматизм',
      readoutProd: 'Производительность',
      readoutLow: 'низкий',
      readoutHigh: 'высокая',
      curveNote: 'График показывает направление и соотношение, а не измеренные данные вашего предприятия. Проверяемые цифры собраны в разделе «Кейсы».',
      maturityLabel: 'Шкала зрелости',

      /* stage panel */
      stageOf: 'Стадия',
      sideOpen: 'Открыть стадию',
      trirNote: 'TRIR - число регистрируемых травм на 200 тысяч отработанных часов.',
      phrasesHeading: 'Как здесь говорят',
      rolesHeading: 'Кто и что делает на этой стадии',
      nowLabel: 'Что происходит',
      nextLabel: 'Шаг вперёд',
      transitionHeadingNext: 'Как перейти на следующую стадию',
      transitionHeadingHold: 'Как удержать результат',
      prevStage: 'Предыдущая стадия',
      nextStage: 'Следующая стадия',
      roleLabels: ['Рядовые работники', 'Линейные руководители', 'Высшее руководство'],

      /* effect block */
      effectKicker: 'Эффект',
      effectHeading: 'Растёт не только безопасность',
      effectLead: 'Кривая Брэдли обычно показывает один график: травматизм. На практике вместе с ним меняется вся операционная картина. Ниже цифры из публичных кейсов и исследований, ссылки на источники в разделе «Кейсы».',
      effectMetrics: [
        { prefix: '+', num: 45, decimals: 0, suffix: '%', label: 'производительность на сотрудника', src: 'Alcoa, 1987–2000' },
        { prefix: '×', num: 9, decimals: 0, suffix: '', label: 'рост капитализации компании', src: 'Alcoa: 3 → 27,5 млрд $' },
        { prefix: '−', num: 89, decimals: 0, suffix: '%', label: 'частота травм с потерей времени', src: 'Alcoa: 1,86 → 0,23' },
        { prefix: '', num: 2.2, decimals: 1, suffix: ' €', label: 'отдачи на каждый 1 € профилактики', src: 'ISSA и DGUV, 15 стран' }
      ],
      effectMechHeading: 'Почему вместе с безопасностью растёт эффективность',
      effectMechLead: 'Механика простая. Зрелая культура убирает из работы то, что мешает и людям, и производству.',
      effectMech: [
        {
          t: 'Меньше аварийных остановок',
          d: 'Опасную ситуацию замечают до поломки. Оборудование работает по плану, а не встаёт на внеплановый ремонт.'
        },
        {
          t: 'Люди говорят о проблемах',
          d: 'Там, где за сообщение не наказывают, руководитель видит сбои процесса в реальном времени. Это тот же поток данных, что нужен для роста качества.'
        },
        {
          t: 'Руководитель стал наставником',
          d: 'Меньше карательного контроля, меньше переделок и текучести. Новичок выходит на норму быстрее.'
        },
        {
          t: 'Порядок на рабочем месте',
          d: 'Свободные проходы, инструмент на месте, понятные операции. Это одновременно безопасность и производительность.'
        }
      ],
      effectQuote: 'Если вы хотите понять, как идут дела у Alcoa, смотрите на наши показатели безопасности.',
      effectQuoteAuthor: 'Пол О\'Нил, генеральный директор Alcoa, 1987',

      /* cases */
      casesKicker: 'Проверяемые цифры',
      casesHeading: 'Кейсы и исследования',
      casesLead: 'Пять источников, на которые можно ссылаться в разговоре с руководством: два корпоративных кейса, международное исследование, оценка регулятора и российская отчётность.',
      casesFactsLabel: 'Цифры',
      casesTakeLabel: 'Что из этого следует',
      casesLink: 'Открыть источник',
      casesDisclaimer: 'Цифры приведены по публичным материалам компаний, исследовательских организаций и регуляторов. Даты обращения к источникам: июль 2026 года.',
      cases: [
        {
          org: 'Alcoa',
          period: '1987–2000',
          title: 'Безопасность как единственный приоритет первого дня',
          facts: [
            'Частота травм с потерей рабочего времени: 1,86 → 0,23, то есть минус 89%',
            'Производительность на сотрудника: плюс 45%',
            'Капитализация: 3 млрд $ → 27,5 млрд $',
            'Чистая прибыль: 200 млн $ → около 1,5 млрд $'
          ],
          take: 'Пол О\'Нил начал не с маржи и не с доли рынка. Он выбрал показатель, который касается каждого работника, и через него перестроил управляемость всей компании.',
          url: 'https://www.forbes.com/sites/roddwagner/2019/01/22/have-we-learned-the-alcoa-keystone-habit-lesson/',
          host: 'forbes.com'
        },
        {
          org: 'DuPont / dss+',
          period: '1995 - настоящее время',
          title: 'Компания, которая построила эту кривую',
          facts: [
            'Кривая Брэдли разработана внутри DuPont в 1995 году на основе собственной практики',
            'Модель описывает четыре стадии: реактивная, зависимая, независимая, взаимозависимая',
            'Авторы связывают движение по кривой с ростом качества, эффективности и производительности'
          ],
          take: 'Модель родилась не в академии, а в химической компании, где цена ошибки измеряется жизнями. Поэтому в ней нет описания идеала, зато есть описание переходов.',
          url: 'https://www.consultdss.com/dupont-bradley-curve/',
          host: 'consultdss.com'
        },
        {
          org: 'ISSA и DGUV',
          period: 'исследование, 15 стран',
          title: 'Return on Prevention: сколько приносит профилактика',
          facts: [
            'Каждый 1 € на профилактику в расчёте на работника в год даёт около 2,20 € отдачи',
            'Опрошены более 300 компаний в 15 странах',
            'Учтены прямые и косвенные эффекты: простои, качество, репутация, страховые платежи'
          ],
          take: 'Это ответ финансовому директору на вопрос «зачем платить за то, чего не случилось». Соотношение считали не консультанты по продаже услуг, а система социального страхования.',
          url: 'https://www.issa.int/node/25672',
          host: 'issa.int'
        },
        {
          org: 'OSHA, США',
          period: 'оценка регулятора',
          title: 'Business Case for Safety and Health',
          facts: [
            'Отдача от работающей программы безопасности: 4–6 $ на каждый вложенный 1 $',
            'Косвенные потери от травмы обычно кратно выше прямых выплат',
            'Регулятор отдельно называет рост производительности и качества среди эффектов'
          ],
          take: 'Даже надзорный орган строит аргумент не через штрафы, а через экономику предприятия. Полезно, когда безопасность в бюджете идёт строкой расходов.',
          url: 'https://www.osha.gov/businesscase',
          host: 'osha.gov'
        },
        {
          org: 'Северсталь',
          period: '2024 год',
          title: 'Российская отчётность: безопасность в квартальном релизе',
          facts: [
            'LTIFR за 12 месяцев 2024 года: 0,44, снижение на 25% год к году',
            'LTIFR в 4 квартале 2024 года: 0,63, снижение на 48% год к году',
            'Показатель считается вместе с подрядчиками'
          ],
          take: 'Крупная российская компания публикует травматизм рядом с выручкой и EBITDA. Это признак того, что показатель считают управленческим, а не отчётным.',
          url: 'https://severstal.com/rus/media/archive/operatsionnye-i-finansovye-rezultaty-severstali-za-4-kv-i-12-mes-2024-goda/',
          host: 'severstal.com'
        }
      ],

      /* quiz */
      quizKicker: 'Самопроверка',
      quizHeading: 'На какой стадии ваша организация?',
      quizLead: 'Восемь вопросов о том, как у вас устроена повседневная работа. Отвечайте честно, выбирайте то, что ближе к реальности, а не к желаемому. Займёт две минуты.',
      quizBullets: [
        '8 вопросов, по одному на экране',
        'Результат сразу, без регистрации',
        'Ответы никуда не отправляются'
      ],
      quizStart: 'Начать тест',
      quizDisclaimer: 'Тест ориентировочный. Он показывает направление для размышлений и не заменяет полноценную оценку культуры безопасности: аудит, опросы восприятия и работу с экспертами.',
      quizStepOf: 'Вопрос {n} из {total}',
      quizBack: 'Назад',
      quizNextQ: 'Дальше',
      quizClose: 'Закрыть',
      quizCloseTitle: 'Закрыть тест',
      quizHint: 'Выберите вариант или нажмите цифру от 1 до 4',
      quizResultLabel: 'Ваш ориентир',
      quizResultTitle: 'Результат',
      quizShowOnCurve: 'Посмотреть эту стадию на кривой',
      quizRestart: 'Пройти заново',
      quizProgressLabel: 'Прогресс теста',

      /* footer */
      footerCreated: 'Создано с Best Practice AI',
      footerTagline: 'Экспертиза × Инновации × Результат',
      footerSources: 'По материалам DuPont / dss+, ISSA, OSHA и публичной отчётности компаний. Модель кривой Брэдли принадлежит DuPont.',
      footerRights: 'Best Practice · Иван Салин'
    },
    stages: [
      {
        name: 'Реактивная',
        short: 'Реактивная',
        tagline: 'Инстинкт вместо системы',
        trir: 'TRIR выше 4.0, показатель скачет',
        zone: 'Красная зона',
        desc: 'Безопасностью никто не управляет. Травмы считают невезением или платой за профессию. Меры принимают после несчастного случая, а до него надеются, что пронесёт.',
        phrases: [
          '«Несчастные случаи - норма в нашей работе»',
          '«Лес рубят - щепки летят»',
          '«Ничего с этим не поделаешь»'
        ],
        roles: [
          {
            now: [
              'Полагаются на инстинкт и личный опыт: «со мной ничего не случится»',
              'Обходят защитные устройства и срезают углы ради скорости',
              'Скрывают микротравмы и опасные ситуации, потому что боятся наказания'
            ],
            next: [
              'Учиться распознавать опасности, а не надеяться на чутьё',
              'Сообщать об опасных ситуациях, пока никто не пострадал'
            ]
          },
          {
            now: [
              'Смотрят только на выполнение плана, состояние участка их не касается',
              'После травмы ищут виноватого, а не сбой в организации работ'
            ],
            next: [
              'Взять на себя ответственность за состояние своего участка',
              'Каждый день коротко говорить с людьми о безопасности',
              'Перестать наказывать за сообщения об опасностях'
            ]
          },
          {
            now: [
              'Считают безопасность затратами и бумажной работой «для инспектора»',
              'Вспоминают о ней после тяжёлого случая или проверки надзора'
            ],
            next: [
              'Публично поддержать программу безопасности и выделить на неё деньги и людей',
              'Ввести базовые правила, назначить ответственных, наладить учёт происшествий'
            ]
          }
        ],
        transition: [
          'Ввести понятные правила и рабочие инструкции по основным операциям',
          'Сделать позицию первых лиц видимой: слова и личное участие, а не приказ в папке',
          'Закрепить за линейными руководителями персональную ответственность за соблюдение правил',
          'Запустить базовое обучение и учёт опасных ситуаций и микротравм'
        ]
      },
      {
        name: 'Зависимая',
        short: 'Зависимая',
        tagline: 'Надзор и правила',
        trir: 'TRIR от 1.0 до 2.0, кривая выходит на плато',
        zone: 'Оранжевая зона',
        desc: 'Безопасность держится на контроле. Правила, инструкции и дисциплина снижают травматизм, но стоит надзору ослабнуть, и люди возвращаются к старым привычкам. Дальше система на страхе не растёт.',
        phrases: [
          '«Соблюдай правила!»',
          '«Безопасность - условие найма»',
          '«Почему они не делают, как им сказано?»'
        ],
        roles: [
          {
            now: [
              'Соблюдают правила из страха: выговор, штраф, увольнение',
              'Ответственность за свою безопасность переложили на начальника',
              'В ночную смену и без контроля работают по-старому'
            ],
            next: [
              'Разобраться, зачем нужно каждое требование, а не заучивать пункты',
              'Начать отвечать за свою безопасность самому, без напоминаний',
              'Сообщать об опасностях по собственной инициативе'
            ]
          },
          {
            now: [
              'Работают надзирателями: постоянный контроль, выговоры, взыскания',
              'После происшествия ищут нарушенный пункт инструкции и виноватого'
            ],
            next: [
              'Сменить роль: из контролёра стать наставником',
              'Привлекать работников к оценке рисков на рабочих местах',
              'Замечать и отмечать безопасную работу, а не только нарушения'
            ]
          },
          {
            now: [
              'Пишут регламенты и чек-листы под требования надзорных органов',
              'Управляют по цифрам аудитов и не видят реальной обстановки в цехах'
            ],
            next: [
              'Показывать безопасное поведение личным примером на площадке',
              'Передавать работникам часть полномочий по безопасности',
              'Учить линейных руководителей наставничеству и работе с людьми'
            ]
          }
        ],
        transition: [
          'Дать работникам право останавливать опасную работу без каких-либо последствий',
          'Включить работников в оценку рисков и комитеты по безопасности',
          'Перестроить стиль руководителей: меньше карательного контроля, больше поддержки',
          'Учить людей распознавать опасности, а не сдавать зачёты ради галочки'
        ]
      },
      {
        name: 'Независимая',
        short: 'Независимая',
        tagline: 'Личная ответственность',
        trir: 'TRIR от 0.4 до 0.8, устойчивое снижение',
        zone: 'Синяя зона',
        desc: 'Работник отвечает за себя сам. Каску надевают потому, что дорога жизнь, а не из страха перед штрафом. Травматизм заметно падает, но каждый пока сам за себя.',
        phrases: [
          '«Береги себя»',
          '«Безопасность начинается с меня»',
          '«Очки я ношу для себя, а не для проверяющего»'
        ],
        roles: [
          {
            now: [
              'Соблюдают требования даже там, где никто не видит',
              'Сами сообщают об опасностях и происшествиях без последствий для себя',
              'В чужие дела не вмешиваются: «сосед рискует - это его дело»'
            ],
            next: [
              'Замечать риски не только свои, но и коллег',
              'Спокойно и уважительно останавливать товарища, который рискует',
              'Помогать соседним бригадам и участкам, а не только своим'
            ]
          },
          {
            now: [
              'Поддерживают инициативу людей и делегируют задачи по безопасности',
              'Отмечают личные достижения работников, а не только показатели участка'
            ],
            next: [
              'Строить доверие внутри бригады, чтобы замечание не считали доносом',
              'Развивать взаимный контроль между коллегами без обид',
              'Показывать команде, что безопасность общая, а не личная задача'
            ]
          },
          {
            now: [
              'Видят в безопасности защиту людей и активов, а не статью расходов',
              'Участвуют в обходах и следят за опережающими показателями'
            ],
            next: [
              'Встроить требования безопасности в закупки, проектирование и выбор подрядчиков',
              'Укреплять культуру сообщений: за честность не наказывают'
            ]
          }
        ],
        transition: [
          'Создать условия для взаимной ответственности: общие цели бригады, а не только личные',
          'Растить психологическую безопасность: замечание коллеги принимают как заботу',
          'Запустить взаимные наблюдения, наставничество и кросс-функциональные комитеты',
          'Признавать и поощрять командные результаты, а не только личные'
        ]
      },
      {
        name: 'Взаимозависимая',
        short: 'Взаимозависимая',
        tagline: 'Общая ответственность',
        trir: 'TRIR ниже 0.2, устойчиво около нуля',
        zone: 'Зелёная зона',
        desc: 'Безопасность стала общим делом и частью характера компании. Люди берегут друг друга, замечание коллеги принимают с благодарностью. Травматизм держится около нуля.',
        phrases: [
          '«Безопасность - это то, как мы работаем и думаем»',
          '«Мы нужны друг другу и бережём друг друга»',
          '«Ноль травм - реальная цель»'
        ],
        roles: [
          {
            now: [
              'Следят и за собой, и за товарищами, вмешиваются без колебаний',
              'Останавливают опасную работу сразу и без страха за карьеру',
              'Открыто сообщают об опасных ситуациях: 50-100 сообщений на один зарегистрированный случай'
            ],
            next: [
              'Сохранять настороженность даже при нулевой статистике',
              'Наставлять новичков и учеников',
              'Участвовать в оценке рисков и комитетах по безопасности'
            ]
          },
          {
            now: [
              'Работают с командой на равных: помогают, а не надзирают',
              'При ошибке разбирают сбой в системе, а не ищут виноватого'
            ],
            next: [
              'Следить за балансом между планом и ресурсами на безопасную работу',
              'Быстро закрывать сообщения об опасностях, чтобы люди не разочаровались в системе'
            ]
          },
          {
            now: [
              'Личным примером ставят жизнь людей выше сроков и амбиций',
              'Учитывают безопасность в каждом решении: от покупки станка до назначения директора'
            ],
            next: [
              'Беречь культуру при реорганизациях, смене руководителей и урезании бюджетов',
              'Держать в поле зрения опережающие показатели, а не только отчётные цифры'
            ]
          }
        ],
        transition: [
          'Культура умеет откатываться назад: реорганизация, новый руководитель или экономия на безопасности быстро возвращают компанию на ступень ниже',
          'Сохранять ресурсы на безопасность даже в трудные для бизнеса периоды',
          'Передавать культуру новым людям: адаптация, наставники, живые истории, а не папка регламентов',
          'Регулярно сверяться с опережающими показателями и настроением людей, а не только со статистикой травм'
        ]
      }
    ],
    transitionSubs: [
      'Из реактивной в зависимую',
      'Из зависимой в независимую',
      'Из независимой во взаимозависимую',
      'Защита от отката назад'
    ],
    quiz: {
      questions: [
        {
          q: 'Что происходит после травмы на производстве?',
          options: [
            'Ищут виноватого и наказывают',
            'Проверяют, какой пункт инструкции нарушен',
            'Пострадавший сам разбирает, что сделал не так',
            'Вся команда разбирает, где сбоит система'
          ]
        },
        {
          q: 'Почему люди носят средства защиты?',
          options: [
            'Надевают, только когда рядом начальник',
            'Чтобы не получить выговор',
            'Потому что ценят своё здоровье',
            'Берегут себя и напоминают об этом другим'
          ]
        },
        {
          q: 'Что происходит с сообщениями об опасных ситуациях?',
          options: [
            'Их скрывают: сообщишь и окажешься виноватым',
            'Сообщают, когда этого требует регламент',
            'Каждый сообщает о том, что заметил сам',
            'Сообщений много, их быстро разбирают и закрывают'
          ]
        },
        {
          q: 'Как ведёт себя мастер или бригадир?',
          options: [
            'Смотрит только на выполнение плана',
            'Контролирует и наказывает за нарушения',
            'Подсказывает и поддерживает инициативу',
            'Работает с командой на равных'
          ]
        },
        {
          q: 'Что делает высшее руководство?',
          options: [
            'Вспоминает о безопасности после происшествий',
            'Требует отчёты и проходит аудиты',
            'Участвует в обходах и смотрит опережающие показатели',
            'Ставит безопасность выше сроков и учитывает её в каждом решении'
          ]
        },
        {
          q: 'Как проходит ночная смена без надзора?',
          options: [
            'Работают как придётся',
            'Про правила забывают, пока никто не видит',
            'Каждый соблюдает требования сам',
            'Команда следит и за собой, и друг за другом'
          ]
        },
        {
          q: 'Коллега работает с явным риском. Что дальше?',
          options: [
            'Никто не вмешивается',
            'Доложат начальнику, пусть он разбирается',
            '«Он взрослый человек, я отвечаю за себя»',
            'Его остановят и помогут, и он скажет спасибо'
          ]
        },
        {
          q: 'Как в компании говорят о целях по травматизму?',
          options: [
            '«Производства без травм не бывает»',
            '«Главное - пройти проверку»',
            '«Каждый отвечает за себя»',
            '«Ноль травм - достижимая цель»'
          ]
        }
      ],
      results: [
        'Ответы ближе всего к реактивной стадии. Начните с базы: правила, видимая позиция руководства и честный учёт происшествий.',
        'Ответы ближе всего к зависимой стадии. Система на контроле работает, но упирается в потолок. Следующий шаг: передавать ответственность людям.',
        'Ответы ближе всего к независимой стадии. Личная ответственность уже есть. Следующий шаг: научить людей беречь не только себя, но и друг друга.',
        'Ответы ближе всего к взаимозависимой стадии. Берегите то, что построили: культура быстро откатывается при реорганизациях и экономии на безопасности.'
      ]
    }
  },

  en: {
    docTitle: 'The Bradley Curve: an interactive safety culture guide',
    decimal: '.',
    ui: {
      slogan: 'Expertise × Innovation × Results',
      navCurve: 'Curve',
      navStages: 'Stages',
      navEffect: 'Effect',
      navCases: 'Cases',
      navTest: 'Test',
      menuOpen: 'Menu',
      soundLabel: 'Sound',
      soundOnTitle: 'Turn sound off',
      soundOffTitle: 'Turn sound on',
      langLabel: 'Language',

      heroKicker: 'Safety culture maturity model · DuPont, 1995',
      heroTitle: 'The Bradley Curve',
      heroLead: 'Four stages of safety culture maturity, and what frontline workers, line managers, and senior leaders do at each one. Move the cursor along the curve, open a stage, take the test.',
      heroNote: 'The more mature the culture, the lower the injury rate and the higher the productivity. Public company cases back this up, not only theory.',
      ctaTest: 'Take the maturity test',
      ctaCurve: 'Explore the curve',
      scrollHint: 'Scroll',
      heroStats: [
        { prefix: '', num: 4, decimals: 0, suffix: '', label: 'maturity stages', note: 'reactive to interdependent' },
        { prefix: '−', num: 89, decimals: 0, suffix: '%', label: 'lost-workday injuries', note: 'Alcoa, 1987–2000' },
        { prefix: '+', num: 45, decimals: 0, suffix: '%', label: 'productivity per employee', note: 'Alcoa, same period' },
        { prefix: '', num: 2.2, decimals: 1, suffix: ' €', label: 'returned per €1 of prevention', note: 'ISSA and DGUV study' }
      ],

      curveKicker: 'Interactive curve',
      curveHeading: 'Two lines moving toward each other',
      curveLead: 'As maturity grows, injuries fall while productivity and efficiency rise. Hover the chart for a cross-section, or pick a stage.',
      axisY: 'Injury rate',
      axisX: 'Safety culture maturity',
      axisY2: 'Productivity',
      legendInjury: 'Injury rate',
      legendProd: 'Productivity and efficiency',
      toggleProd: 'Productivity',
      toggleZones: 'Stage zones',
      tourPlay: 'Play the journey',
      tourStop: 'Stop',
      scrubHint: 'Move the cursor across the chart',
      scrubHintTouch: 'Tap the chart to pick a stage',
      readoutInjury: 'Injury rate',
      readoutProd: 'Productivity',
      readoutLow: 'low',
      readoutHigh: 'high',
      curveNote: 'The chart shows direction and proportion, not measured data from your site. Verifiable figures are in the Cases section.',
      maturityLabel: 'Maturity scale',

      stageOf: 'Stage',
      sideOpen: 'Open the stage',
      trirNote: 'TRIR is the number of recordable injuries per 200,000 hours worked.',
      phrasesHeading: 'What people say here',
      rolesHeading: 'Who does what at this stage',
      nowLabel: 'What happens',
      nextLabel: 'The step forward',
      transitionHeadingNext: 'How to reach the next stage',
      transitionHeadingHold: 'How to hold the ground',
      prevStage: 'Previous stage',
      nextStage: 'Next stage',
      roleLabels: ['Frontline workers', 'Line managers', 'Senior leadership'],

      effectKicker: 'Effect',
      effectHeading: 'Safety is not the only thing that grows',
      effectLead: 'The Bradley Curve usually shows one line: injuries. In practice the whole operating picture moves with it. The figures below come from public cases and research; sources are in the Cases section.',
      effectMetrics: [
        { prefix: '+', num: 45, decimals: 0, suffix: '%', label: 'productivity per employee', src: 'Alcoa, 1987–2000' },
        { prefix: '×', num: 9, decimals: 0, suffix: '', label: 'growth in market value', src: 'Alcoa: $3bn → $27.5bn' },
        { prefix: '−', num: 89, decimals: 0, suffix: '%', label: 'lost-workday injury rate', src: 'Alcoa: 1.86 → 0.23' },
        { prefix: '', num: 2.2, decimals: 1, suffix: ' €', label: 'returned per €1 of prevention', src: 'ISSA and DGUV, 15 countries' }
      ],
      effectMechHeading: 'Why efficiency rises together with safety',
      effectMechLead: 'The mechanics are plain. A mature culture removes the things that get in the way of both people and production.',
      effectMech: [
        {
          t: 'Fewer emergency stops',
          d: 'Hazards get spotted before the breakdown. Equipment runs to plan instead of going into unplanned repair.'
        },
        {
          t: 'People talk about problems',
          d: 'Where reporting is not punished, a manager sees process failures in real time. That is the same data stream quality improvement needs.'
        },
        {
          t: 'The supervisor became a coach',
          d: 'Less punitive control means less rework and lower turnover. New hires reach the standard faster.'
        },
        {
          t: 'Order at the workplace',
          d: 'Clear walkways, tools in place, operations people understand. That is safety and productivity at the same time.'
        }
      ],
      effectQuote: 'If you want to understand how Alcoa is doing, you need to look at our workplace safety figures.',
      effectQuoteAuthor: 'Paul O\'Neill, CEO of Alcoa, 1987',

      casesKicker: 'Verifiable figures',
      casesHeading: 'Cases and research',
      casesLead: 'Five sources you can cite in a conversation with leadership: two corporate cases, an international study, a regulator\'s estimate, and Russian corporate reporting.',
      casesFactsLabel: 'Figures',
      casesTakeLabel: 'What follows from it',
      casesLink: 'Open the source',
      casesDisclaimer: 'Figures are taken from public materials published by companies, research bodies, and regulators. Sources accessed in July 2026.',
      cases: [
        {
          org: 'Alcoa',
          period: '1987–2000',
          title: 'Safety as the only priority of day one',
          facts: [
            'Lost-workday injury rate: 1.86 → 0.23, a drop of 89%',
            'Productivity per employee: up 45%',
            'Market value: $3bn → $27.5bn',
            'Net income: $200m → close to $1.5bn'
          ],
          take: 'Paul O\'Neill did not start with margin or market share. He picked the one metric that touches every worker and used it to rebuild how the whole company was run.',
          url: 'https://www.forbes.com/sites/roddwagner/2019/01/22/have-we-learned-the-alcoa-keystone-habit-lesson/',
          host: 'forbes.com'
        },
        {
          org: 'DuPont / dss+',
          period: '1995 to today',
          title: 'The company that built this curve',
          facts: [
            'The Bradley Curve was created inside DuPont in 1995, based on its own practice',
            'The model describes four stages: reactive, dependent, independent, interdependent',
            'Its authors link movement along the curve to gains in quality, efficiency, and productivity'
          ],
          take: 'The model came out of a chemical company where the cost of a mistake is measured in lives, not out of a university. That is why it describes transitions rather than an ideal.',
          url: 'https://www.consultdss.com/dupont-bradley-curve/',
          host: 'consultdss.com'
        },
        {
          org: 'ISSA and DGUV',
          period: 'study, 15 countries',
          title: 'Return on Prevention: what prevention pays back',
          facts: [
            'Every €1 per employee per year spent on prevention returns about €2.20',
            'More than 300 companies in 15 countries were surveyed',
            'Direct and indirect effects counted: downtime, quality, reputation, insurance premiums'
          ],
          take: 'This answers the CFO question about paying for something that did not happen. The ratio was calculated by the social insurance system, not by consultants selling services.',
          url: 'https://www.issa.int/node/25672',
          host: 'issa.int'
        },
        {
          org: 'OSHA, USA',
          period: 'regulator estimate',
          title: 'Business Case for Safety and Health',
          facts: [
            'A working safety program returns $4 to $6 for every $1 invested',
            'Indirect costs of an injury usually run several times higher than direct payouts',
            'The regulator names productivity and quality gains among the effects'
          ],
          take: 'Even the enforcement body builds its argument through plant economics rather than fines. Useful when safety sits in the budget as a cost line.',
          url: 'https://www.osha.gov/businesscase',
          host: 'osha.gov'
        },
        {
          org: 'Severstal',
          period: '2024',
          title: 'Russian reporting: safety inside the quarterly release',
          facts: [
            'LTIFR for 12 months of 2024: 0.44, down 25% year on year',
            'LTIFR in Q4 2024: 0.63, down 48% year on year',
            'The rate is counted for employees and contractors together'
          ],
          take: 'A major Russian company publishes its injury rate next to revenue and EBITDA. That is a sign the metric is treated as managerial, not as paperwork.',
          url: 'https://severstal.com/rus/media/archive/operatsionnye-i-finansovye-rezultaty-severstali-za-4-kv-i-12-mes-2024-goda/',
          host: 'severstal.com'
        }
      ],

      quizKicker: 'Self-check',
      quizHeading: 'Where is your organization?',
      quizLead: 'Eight questions about how everyday work is actually run. Answer honestly: pick what matches reality, not what you wish were true. Two minutes.',
      quizBullets: [
        '8 questions, one per screen',
        'Result right away, no sign-up',
        'Answers are never sent anywhere'
      ],
      quizStart: 'Start the test',
      quizDisclaimer: 'This is a rough self-check. It points a direction for thinking and does not replace a proper safety culture assessment: audits, perception surveys, and expert work.',
      quizStepOf: 'Question {n} of {total}',
      quizBack: 'Back',
      quizNextQ: 'Next',
      quizClose: 'Close',
      quizCloseTitle: 'Close the test',
      quizHint: 'Pick an option or press a number from 1 to 4',
      quizResultLabel: 'Your reference point',
      quizResultTitle: 'Result',
      quizShowOnCurve: 'See this stage on the curve',
      quizRestart: 'Take it again',
      quizProgressLabel: 'Test progress',

      footerCreated: 'Created with Best Practice AI',
      footerTagline: 'Expertise × Innovation × Results',
      footerSources: 'Based on DuPont / dss+, ISSA, and OSHA materials and public corporate reporting. The Bradley Curve model belongs to DuPont.',
      footerRights: 'Best Practice · Ivan Salin'
    },
    stages: [
      {
        name: 'Reactive',
        short: 'Reactive',
        tagline: 'Instinct instead of a system',
        trir: 'TRIR above 4.0, and it swings wildly',
        zone: 'Red zone',
        desc: 'Nobody manages safety. Injuries are treated as bad luck or the price of the trade. Action comes after an accident; before one, everybody hopes for the best.',
        phrases: [
          '"Accidents are just part of the job"',
          '"You can\'t make an omelet without breaking eggs"',
          '"There\'s nothing you can do about it"'
        ],
        roles: [
          {
            now: [
              'Rely on instinct and personal experience: "it won\'t happen to me"',
              'Bypass guards and cut corners to work faster',
              'Hide minor injuries and near misses because they fear punishment'
            ],
            next: [
              'Learn to spot hazards instead of trusting gut feeling',
              'Report unsafe conditions before somebody gets hurt'
            ]
          },
          {
            now: [
              'Watch production targets only; the state of the shop floor is not their problem',
              'After an injury, hunt for a scapegoat instead of a flaw in how work is organized'
            ],
            next: [
              'Own the safety of their area and their crew',
              'Talk to people about safety briefly every day',
              'Stop punishing people for reporting hazards'
            ]
          },
          {
            now: [
              'Treat safety as a cost and as paperwork "for the inspector"',
              'Remember it exists after a serious accident or a regulator\'s visit'
            ],
            next: [
              'Back the safety program publicly and fund it with money and people',
              'Set basic rules, assign clear owners, start tracking incidents'
            ]
          }
        ],
        transition: [
          'Write clear rules and working procedures for the main operations',
          'Make top management\'s position visible: words and presence, not a memo in a folder',
          'Hold line managers personally accountable for compliance in their areas',
          'Start basic training and a log of near misses and minor injuries'
        ]
      },
      {
        name: 'Dependent',
        short: 'Dependent',
        tagline: 'Supervision and rules',
        trir: 'TRIR between 1.0 and 2.0, the curve hits a plateau',
        zone: 'Amber zone',
        desc: 'Safety rests on control. Rules, procedures, and discipline cut injuries, but the moment supervision weakens, people slip back into old habits. A system built on fear stops growing here.',
        phrases: [
          '"Follow the rules!"',
          '"Safety is a condition of employment"',
          '"Why don\'t they just do what they\'re told?"'
        ],
        roles: [
          {
            now: [
              'Follow rules out of fear: a reprimand, a fine, a lost job',
              'Have handed responsibility for their own safety to the boss',
              'Work the old way on night shifts and wherever nobody is watching'
            ],
            next: [
              'Understand why each requirement exists instead of memorizing clauses',
              'Take charge of their own safety without being reminded',
              'Report hazards on their own initiative'
            ]
          },
          {
            now: [
              'Act as enforcers: constant oversight, reprimands, penalties',
              'After an incident, look for the violated clause and the person to blame'
            ],
            next: [
              'Change the role: from enforcer to coach',
              'Involve workers in assessing risks at their workplaces',
              'Notice and recognize safe work, not just violations'
            ]
          },
          {
            now: [
              'Write regulations and checklists to satisfy the regulator',
              'Manage by audit numbers and miss the real climate on the shop floor'
            ],
            next: [
              'Model safe behavior in person, out on the site',
              'Hand part of the safety authority down to the workforce',
              'Teach line managers coaching and people skills'
            ]
          }
        ],
        transition: [
          'Give workers the right to stop unsafe work with zero consequences',
          'Bring workers into risk assessments and safety committees',
          'Shift the supervisor style: less punitive control, more support',
          'Train for real hazard recognition, not for passing a test'
        ]
      },
      {
        name: 'Independent',
        short: 'Independent',
        tagline: 'Personal responsibility',
        trir: 'TRIR between 0.4 and 0.8, steady decline',
        zone: 'Blue zone',
        desc: 'People answer for themselves. They put the hard hat on because life matters, not because a fine is coming. Injuries drop noticeably, but everyone still watches out only for themselves.',
        phrases: [
          '"Look out for yourself"',
          '"Safety starts with me"',
          '"I wear my glasses for myself, not for the inspector"'
        ],
        roles: [
          {
            now: [
              'Follow the requirements even where nobody is watching',
              'Report hazards and incidents on their own, without fear',
              'Stay out of other people\'s business: "if he takes risks, that\'s his problem"'
            ],
            next: [
              'Notice risks around colleagues, not only their own',
              'Calmly and respectfully stop a workmate who is taking a risk',
              'Help neighboring crews and areas, not just their own'
            ]
          },
          {
            now: [
              'Support initiative and delegate safety tasks',
              'Recognize individual achievements, not just the area\'s numbers'
            ],
            next: [
              'Build trust in the crew so a remark is not taken as snitching',
              'Grow peer-to-peer feedback without hard feelings',
              'Show the team that safety is shared work, not a solo task'
            ]
          },
          {
            now: [
              'See safety as protecting people and assets, not as a cost line',
              'Join site walks and track leading indicators'
            ],
            next: [
              'Build safety into procurement, design, and contractor selection',
              'Strengthen the reporting culture: honesty is never punished'
            ]
          }
        ],
        transition: [
          'Create conditions for mutual accountability: crew goals, not only personal ones',
          'Grow psychological safety so a colleague\'s remark is taken as care',
          'Launch peer observations, mentoring, and cross-functional committees',
          'Recognize and reward team results, not only individual ones'
        ]
      },
      {
        name: 'Interdependent',
        short: 'Interdependent',
        tagline: 'Shared responsibility',
        trir: 'TRIR below 0.2, steady near zero',
        zone: 'Green zone',
        desc: 'Safety has become a shared cause and part of the company\'s character. People protect each other, and a colleague\'s remark is met with thanks. Injuries stay near zero.',
        phrases: [
          '"Safety is how we work and how we think"',
          '"We need each other and we look out for each other"',
          '"Zero injuries is a realistic goal"'
        ],
        roles: [
          {
            now: [
              'Watch out for themselves and for their workmates, and step in without hesitation',
              'Stop unsafe work immediately, with no fear for their careers',
              'Report openly: 50 to 100 near-miss reports per recordable incident'
            ],
            next: [
              'Stay alert even when the statistics show zero',
              'Mentor newcomers and apprentices',
              'Take part in risk assessments and safety committees'
            ]
          },
          {
            now: [
              'Work with the team as partners: they help rather than police',
              'When a mistake happens, examine the system instead of hunting for the guilty'
            ],
            next: [
              'Watch the balance between production targets and resources for safe work',
              'Close hazard reports fast so people keep trusting the system'
            ]
          },
          {
            now: [
              'Put people\'s lives above deadlines and ambitions, by personal example',
              'Weigh safety in every decision: from buying a machine to appointing a director'
            ],
            next: [
              'Protect the culture through reorganizations, leadership changes, and budget cuts',
              'Keep watching leading indicators, not only the reported numbers'
            ]
          }
        ],
        transition: [
          'Culture can slide back: a reorganization, a new boss, or savings on safety quickly push a company down a stage',
          'Keep funding safety even in hard times for the business',
          'Pass the culture on to new people: onboarding, mentors, and live stories rather than a folder of regulations',
          'Check leading indicators and people\'s mood regularly, not just the injury statistics'
        ]
      }
    ],
    transitionSubs: [
      'From Reactive to Dependent',
      'From Dependent to Independent',
      'From Independent to Interdependent',
      'Guarding against a slide back'
    ],
    quiz: {
      questions: [
        {
          q: 'What happens after an injury on site?',
          options: [
            'A guilty person is found and punished',
            'They check which clause of the procedure was violated',
            'The injured person works out on their own what went wrong',
            'The whole team examines where the system failed'
          ]
        },
        {
          q: 'Why do people wear protective equipment?',
          options: [
            'Only when the boss is nearby',
            'To avoid a reprimand',
            'Because they value their health',
            'They protect themselves and remind others to do the same'
          ]
        },
        {
          q: 'What happens to hazard reports?',
          options: [
            'People hide them: report something and you become the suspect',
            'People report when a procedure requires it',
            'Everyone reports what they notice themselves',
            'Reports are many, and they get resolved and closed fast'
          ]
        },
        {
          q: 'How does a supervisor or foreman behave?',
          options: [
            'Watches only the production plan',
            'Controls and punishes violations',
            'Coaches and supports initiative',
            'Works with the team as an equal partner'
          ]
        },
        {
          q: 'What does senior leadership do?',
          options: [
            'Remembers safety after incidents',
            'Demands reports and passes audits',
            'Joins site walks and tracks leading indicators',
            'Puts safety above deadlines and weighs it in every decision'
          ]
        },
        {
          q: 'How does a night shift go without supervision?',
          options: [
            'People work however they like',
            'Rules are forgotten while nobody watches',
            'Everyone follows the requirements on their own',
            'The team watches out for itself and for each other'
          ]
        },
        {
          q: 'A colleague is clearly taking a risk. What happens next?',
          options: [
            'Nobody steps in',
            'Somebody tells the boss and lets him sort it out',
            '"He\'s an adult, I answer for myself"',
            'People stop him, help him, and he says thank you'
          ]
        },
        {
          q: 'How does the company talk about injury targets?',
          options: [
            '"There\'s no such thing as production without injuries"',
            '"The main thing is to pass the inspection"',
            '"Everyone answers for themselves"',
            '"Zero injuries is an achievable goal"'
          ]
        }
      ],
      results: [
        'Your answers sit closest to the Reactive stage. Start with the basics: rules, a visible position from leadership, and honest incident records.',
        'Your answers sit closest to the Dependent stage. Control works but has hit its ceiling. The next step: hand responsibility to the people.',
        'Your answers sit closest to the Independent stage. Personal responsibility is there. The next step: teach people to protect each other, not only themselves.',
        'Your answers sit closest to the Interdependent stage. Protect what you have built: culture slides back fast during reorganizations and cost cutting.'
      ]
    }
  }
};
