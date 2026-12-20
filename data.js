window.OVERCLOCKED_CONFIG = {
  brand: "Overclocked",
  discordUrl: "https://discord.gg/Sn4jpk8BrV",
  lastCheck: "20 Ara 2026",

  roles: {
    kurucu: { label: "KURUCU", cls: "role-founder" },
    yonetici: { label: "YÖNETİCİ", cls: "role-admin" },
    booster: { label: "BOOSTER", cls: "role-booster" },
    uye: { label: "ÜYE", cls: "role-member" }
  },

  // Varsayılan kullanıcılar (şifreler düz metin yerine tuzlanmış SHA-256 hash olarak saklanır)
  defaultUsers: [
    {
      username: "kurucu",
      email: "kurucu@overclocked.win",
      passwordHash: "f5c51fbe9ef61f6ca5331c4162dc910e505f0f3666408cce31570048dedcaf13",
      role: "kurucu"
    }
  ],

  // Varsayılan duyuru (boş bırakılabilir)
  defaultBroadcast: null,

  // Varsayılan yasaklı kullanıcılar listesi
  defaultBannedUsers: [],

  // Varsayılan çekilişler (Admin Panelinden yenilerini açabilirsiniz)
  defaultGiveaways: [],

  categoryCards: [
    {
      id: "VALORANT",
      badge: "SHOOTER",
      title: "VALORANT",
      desc: "Skin, Hesap & Araçlar",
      cta: "Ürünleri İncele"
    },
    {
      id: "LEAGUE OF LEGENDS",
      badge: "MOBA",
      title: "LEAGUE OF LEGENDS",
      desc: "Hesap & Premium Araçlar",
      cta: "Ürünleri İncele"
    },
    {
      id: "COUNTER STRIKE 2",
      badge: "SHOOTER",
      title: "COUNTER STRIKE 2",
      desc: "Skin, Hesap & Bypass",
      cta: "Ürünleri İncele"
    },
    {
      id: "ROBLOX",
      badge: "RBLX",
      title: "ROBLOX",
      desc: "Roblox ürünler barındırır",
      cta: "Ürünleri İncele"
    },
    {
      id: "BOOSTER ÖZEL",
      badge: "VIP BOOSTER",
      title: "BOOSTER ÖZEL",
      desc: "VIP İndirimli & Özel Ürünler",
      cta: "VIP Alanı",
      vip: true
    },
    {
      id: "EKSTRA",
      badge: "EKSTRA",
      title: "EKSTRA",
      desc: "Ekstra ürünler barındırır",
      cta: "Ürünleri İncele"
    },
    {
      id: "MİNECRAFT",
      badge: "MC",
      title: "MİNECRAFT",
      desc: "Minecraft ürünler barındırır",
      cta: "Ürünleri İncele"
    },
    {
      id: "CRAFTRISE",
      badge: "CR",
      title: "CRAFTRISE",
      desc: "CraftRise config, texture & araçlar",
      cta: "Ürünleri İncele"
    },
    {
      id: "ÇEKİLİŞ",
      badge: "ETKİNLİK",
      title: "ÇEKİLİŞLER",
      desc: "Ücretsiz ödül ve VIP çekilişleri",
      cta: "Çekilişe Katıl",
      vip: true
    }
  ],

  // Ürünler boş bırakıldı — Admin Panelinden veya buradan ekleyebilirsiniz.
  tools: [],

  defaultComments: [
    {
      id: "c1",
      author: "kurucu",
      role: "kurucu",
      rating: 5,
      category: "Genel",
      text: "Overclocked topluluk duvarına hoş geldiniz. Tüm araçlar ücretsiz ve reklamsız. Görüşlerinizi buraya bırakabilirsiniz.",
      date: "20 Ara 2026",
      likes: 14
    },
    {
      id: "c2",
      author: "booster_pro",
      role: "booster",
      rating: 5,
      category: "COUNTER STRIKE 2",
      text: "CS2 Toolkit config yedekleme olayı çok temiz olmuş, diğer çöp reklamlı sitelerden sonra ilaç gibi geldi.",
      date: "20 Ara 2026",
      likes: 7
    },
    {
      id: "c3",
      author: "kerem_mc",
      role: "uye",
      rating: 5,
      category: "CRAFTRISE",
      text: "CraftRise ve Minecraft için sade arayüz mükemmel, güncellemeleri bekliyoruz.",
      date: "19 Ara 2026",
      likes: 5
    }
  ],

  faqs: [
    {
      q: "Gerçekten tamamen ücretsiz mi?",
      a: "Evet. Overclocked üzerindeki tüm araçlar ücretsiz paylaşılır. Reklam duvarı veya kısaltılmış link zinciri yoktur."
    },
    {
      q: "Ürünler nasıl eklenir veya güncellenir?",
      a: "Sadece site sahibi tarafından GitHub reposundaki data.js dosyasından yönetilir. Dışarıdan hesap girişi veya yetkisiz ürün ekleme kapalıdır."
    },
    {
      q: "Destek veya istek için nereye yazabilirim?",
      a: "Topluluk Duvarı'na yorum bırakabilir veya Discord sunucumuzdan bize doğrudan ulaşabilirsiniz."
    }
  ]
};
