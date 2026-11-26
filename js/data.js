const PRODUCTS = [
    {
        id: 1,
        name: "Пепперони Фреш",
        category: "meat",
        isHit: true,
        description: "Пикантная пепперони, увеличенная порция моцареллы, томаты и фирменный томатный соус.",
        image: "assets/pizza_pepperoni.svg",
        isPizza: true,
        prices: {
            "25 см": 479,
            "30 см": 689,
            "35 см": 849
        }
    },
    {
        id: 2,
        name: "Сырный Цыпленок",
        category: "cheese",
        isHit: true,
        description: "Нежное куриное филе, моцарелла, сыры чеддер и пармезан, сочный сырный соус и томаты.",
        image: "assets/pizza_cheese.svg",
        isPizza: true,
        prices: {
            "25 см": 519,
            "30 см": 729,
            "35 см": 899
        }
    },
    {
        id: 3,
        name: "Мясной Микс BBQ",
        category: "meat",
        isHit: true,
        description: "Охотничьи колбаски, бекон, ветчина, цыпленок, красный лук, моцарелла и соус барбекю.",
        image: "assets/pizza_meat.svg",
        isPizza: true,
        prices: {
            "25 см": 549,
            "30 см": 769,
            "35 см": 949
        }
    },
    {
        id: 4,
        name: "Четыре Сыра",
        category: "cheese",
        isHit: false,
        description: "Моцарелла, сыры чеддер и пармезан, сыр с голубой плесенью и нежный сливочный соус.",
        image: "assets/pizza_cheese.svg",
        isPizza: true,
        prices: {
            "25 см": 529,
            "30 см": 739,
            "35 см": 919
        }
    },
    {
        id: 5,
        name: "Острая Мексиканская",
        category: "meat",
        isHit: false,
        description: "Острая пепперони, цыпленок, перец халапеньо, сладкий перец, томаты и соус сальса.",
        image: "assets/pizza_spicy.svg",
        isPizza: true,
        prices: {
            "25 см": 539,
            "30 см": 749,
            "35 см": 929
        }
    },
    {
        id: 6,
        name: "Картофель из печи",
        category: "snacks",
        isHit: true,
        description: "Ароматные запеченные дольки картофеля со специями и чесночным соусом в комплекте.",
        image: "assets/snack_fries.svg",
        isPizza: false,
        prices: {
            "Стандарт": 199,
            "Большая": 269
        }
    },
    {
        id: 7,
        name: "Сырные палочки",
        category: "snacks",
        isHit: false,
        description: "Хрустящие палочки с тянущейся моцареллой внутри и брусничным соусом.",
        image: "assets/snack_fries.svg",
        isPizza: false,
        prices: {
            "6 шт": 249,
            "10 шт": 369
        }
    },
    {
        id: 8,
        name: "Кола Классик",
        category: "drinks",
        isHit: false,
        description: "Сильногазированный освежающий напиток, подается охлажденным.",
        image: "assets/drink_cola.svg",
        isPizza: false,
        prices: {
            "0.5 л": 129,
            "1.0 л": 189
        }
    }
];
