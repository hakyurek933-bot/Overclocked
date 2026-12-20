window.OVERCLOCKED_CONFIG = {
  brand: "Overclocked",
  discordUrl: "https://discord.gg/Sn4jpk8BrV",
  lastCheck: "20 Ara 2026",

  // Kullanıcılar (şifreler düz metin yerine tuzlanmış SHA-256 hash olarak saklanır)
  defaultUsers: [
    {
      username: "kurucu",
      email: "kurucu@overclocked.win",
      passwordHash: "f5c51fbe9ef61f6ca5331c4162dc910e505f0f3666408cce31570048dedcaf13",
      role: "kurucu"
    },
    {
      username: "booster_pro",
      email: "booster@overclocked.win",
      passwordHash: "12763dd31baab7fed2ec2959a7d85024b276c6865aaae74449c20fdee588e387",
      role: "booster"
    }
  ],

  roles: {
    kurucu: { label: "KURUCU", cls: "role-founder" },
    yonetici: { label: "YÖNETİCİ", cls: "role-admin" },
    booster: { label: "BOOSTER", cls: "role-booster" },
    uye: { label: "ÜYE", cls: "role-member" }
  },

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
    }
  ],

  tools: [
    {
      id: "oc-val-core",
      name: "OC Valorant Overlay",
      category: "VALORANT",
      status: "online",
      version: "v2.4.1",
      size: "14.2 MB",
      platform: "Win 10 / 11",
      updated: "20 Ara 2026",
      description: "Düşük gecikmeli arayüz, yapılandırma profilleri ve hızlı ayar geçişi.",
      tags: ["Ücretsiz", "Hızlı", "Profil"],
      sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      downloadUrl: "#dosya-ekle-oc-val-core",
      changelog: [
        "Yeni yama için uyumluluk güncellendi.",
        "Bellek kullanımı %18 düşürüldü."
      ]
    },
    {
      id: "oc-lol-pack",
      name: "OC LoL Utility Suite",
      category: "LEAGUE OF LEGENDS",
      status: "online",
      version: "v1.6.0",
      size: "11.5 MB",
      platform: "Win 10 / 11",
      updated: "19 Ara 2026",
      description: "Rün profilleri, hesap yöneticisi ve sade performans ayarları.",
      tags: ["Ücretsiz", "MOBA", "Güncel"],
      sha256: "7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730",
      downloadUrl: "#dosya-ekle-oc-lol-pack",
      changelog: [
        "Yeni sezon rün presetleri eklendi."
      ]
    },
    {
      id: "oc-cs2-suite",
      name: "OC CS2 Toolkit",
      category: "COUNTER STRIKE 2",
      status: "online",
      version: "v1.9.0",
      size: "9.8 MB",
      platform: "Win 10 / 11",
      updated: "19 Ara 2026",
      description: "Autoexec yöneticisi, crosshair kütüphanesi ve FPS optimizasyon paketi.",
      tags: ["Ücretsiz", "Config", "Hafif"],
      sha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      downloadUrl: "#dosya-ekle-oc-cs2-suite",
      changelog: [
        "Topluluk crosshair presetleri eklendi.",
        "Autoexec yedekleme sistemi geliştirildi."
      ]
    },
    {
      id: "oc-roblox-hub",
      name: "OC Roblox Optimizer",
      category: "ROBLOX",
      status: "online",
      version: "v1.4.2",
      size: "5.2 MB",
      platform: "Win 10 / 11",
      updated: "18 Ara 2026",
      description: "FPS unlocker ayarları, grafik presetleri ve hızlı başlatıcı.",
      tags: ["Ücretsiz", "RBLX", "FPS"],
      sha256: "b5bb9d8014a0f9b1d61e21e796d78dccdf1352f23cd32812f4850b878ae4944c",
      downloadUrl: "#dosya-ekle-oc-roblox-hub",
      changelog: [
        "Yüksek yenileme hızı (240Hz+) profili eklendi."
      ]
    },
    {
      id: "oc-booster-vip",
      name: "OC Booster Pack",
      category: "BOOSTER ÖZEL",
      status: "online",
      version: "v3.0.0",
      size: "22.4 MB",
      platform: "Win 10 / 11",
      updated: "20 Ara 2026",
      description: "Discord sunucusuna boost basan üyelere özel tema, erken erişim ve config paketi.",
      tags: ["VIP", "Booster", "Erken Erişim"],
      sha256: "2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
      downloadUrl: "#dosya-ekle-oc-booster-vip",
      changelog: [
        "Yeni özel configler ve arayüz paketi eklendi."
      ]
    },
    {
      id: "oc-extra-fps",
      name: "OC FrameBoost & Ping",
      category: "EKSTRA",
      status: "online",
      version: "v4.0.3",
      size: "6.4 MB",
      platform: "Win 10 / 11",
      updated: "17 Ara 2026",
      description: "Arka plan servislerini düzenleyen, güç planı ve DNS gecikmesini optimize eden araç.",
      tags: ["Ücretsiz", "Sistem", "Ağ"],
      sha256: "fcde2b2edba56bf408601fb721fe9b5c338d10ee429ea04fae5511b68fbf8fb9",
      downloadUrl: "#dosya-ekle-oc-extra-fps",
      changelog: [
        "Tek tıkla varsayılan ayarlara dönüş eklendi."
      ]
    },
    {
      id: "oc-mc-client",
      name: "OC Minecraft Client",
      category: "MİNECRAFT",
      status: "online",
      version: "v2.1.0",
      size: "18.1 MB",
      platform: "Win 10 / 11",
      updated: "19 Ara 2026",
      description: "1.8.9 - 1.21 arası FPS odaklı sade profil, mod ve shader paketi.",
      tags: ["Ücretsiz", "MC", "FPS"],
      sha256: "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
      downloadUrl: "#dosya-ekle-oc-mc-client",
      changelog: [
        "1.21.4 optimizasyon ayarları eklendi."
      ]
    },
    {
      id: "oc-cr-pack",
      name: "OC CraftRise FPS Pack",
      category: "CRAFTRISE",
      status: "updating",
      version: "v1.2.5",
      size: "12.9 MB",
      platform: "Win 10 / 11",
      updated: "20 Ara 2026",
      description: "CraftRise için özel hafif texture pack, PvP ayarları ve gecikme düzenleyici.",
      tags: ["Ücretsiz", "CraftRise", "PvP"],
      sha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
      downloadUrl: "#dosya-ekle-oc-cr-pack",
      changelog: [
        "Yeni PvP texture pack test ediliyor."
      ]
    }
  ],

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
      q: "Kurucu Paneli ile nasıl ürün eklerim?",
      a: "Sağ üstten Giriş Yap'a tıklayıp yetkili kurucu hesabınızla giriş yapın. Header'da açılan Kurucu Paneli butonundan yeni ürün ekleyebilir veya mevcut ürünleri silebilirsiniz."
    },
    {
      q: "Canlı veritabanı bağlayabilir miyim?",
      a: "Bu sürüm Vercel'de sıfır kurulumla çalışması için localStorage kullanır. İsterseniz daha sonra Supabase veya Firebase bağlayarak tüm kullanıcıların aynı ürünleri ve yorumları görmesini sağlayabilirsiniz."
    }
  ]
};
