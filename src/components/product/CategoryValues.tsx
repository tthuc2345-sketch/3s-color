import { BadgeCheck, BarChart3, BookOpen, Brain, Camera, Eye, Factory, Handshake, Info, Sparkles, Fingerprint, Gem, Heart, Layers, Megaphone, MessageSquareText, MousePointerClick, PackageCheck, PartyPopper, Share2, ShieldCheck, ShoppingCart, Target, TrendingUp, Trophy, Utensils, type LucideIcon } from "lucide-react";

type Block = { title: string; intro: string; items: { icon: LucideIcon; t: string; d: string }[]; slogan?: string };

/** Nội dung giới thiệu thêm cho từng danh mục (theo slug). Danh mục không có ở đây thì không hiển thị. */
const CONTENT: Record<string, Block> = {
  "thiet-ke-logo": {
    title: "Giá trị chiến lược của thiết kế logo",
    intro:
      "Logo không chỉ là biểu tượng nhận diện, mà còn là nền tảng xây dựng bản sắc, truyền tải giá trị và khẳng định vị thế của doanh nghiệp trên thị trường.",
    items: [
      { icon: Fingerprint, t: "Khẳng định bản sắc", d: "Tạo dấu ấn riêng biệt, thể hiện cá tính, tầm nhìn và giá trị cốt lõi của thương hiệu." },
      { icon: Brain, t: "Tăng khả năng nhận diện", d: "Giúp khách hàng dễ dàng nhận biết và ghi nhớ thương hiệu ngay từ lần tiếp xúc đầu tiên." },
      { icon: ShieldCheck, t: "Xây dựng niềm tin", d: "Thể hiện sự chuyên nghiệp, uy tín và nâng cao giá trị thương hiệu trong mắt khách hàng." },
      { icon: Layers, t: "Đồng bộ nhận diện", d: "Đảm bảo tính nhất quán trên website, bao bì, ấn phẩm, biển hiệu và các kênh truyền thông." },
      { icon: Trophy, t: "Nâng cao năng lực cạnh tranh", d: "Tạo sự khác biệt trước đối thủ và gia tăng cơ hội được khách hàng lựa chọn." },
      { icon: Gem, t: "Gia tăng giá trị thương hiệu", d: "Xây dựng nền tảng hình ảnh bền vững, hỗ trợ doanh nghiệp phát triển và mở rộng thị trường." },
    ],
  },
  "bao-bi": {
    title: "Giá trị chiến lược của thiết kế bao bì chuyên nghiệp",
    intro:
      "Bao bì không chỉ bảo vệ sản phẩm mà còn là công cụ truyền thông trực tiếp, giúp thương hiệu tạo ấn tượng, nâng cao giá trị sản phẩm và thúc đẩy quyết định mua hàng.",
    items: [
      { icon: Eye, t: "Thu hút ánh nhìn", d: "Thiết kế ấn tượng giúp sản phẩm nổi bật trên kệ hàng, thu hút sự chú ý của khách hàng ngay từ cái nhìn đầu tiên." },
      { icon: Fingerprint, t: "Khẳng định bản sắc", d: "Truyền tải cá tính, thông điệp và giá trị cốt lõi của thương hiệu thông qua màu sắc, hình ảnh và kiểu dáng bao bì." },
      { icon: Gem, t: "Nâng tầm giá trị sản phẩm", d: "Bao bì chuyên nghiệp nâng cao giá trị cảm nhận, thể hiện chất lượng và tạo dựng niềm tin với khách hàng." },
      { icon: ShoppingCart, t: "Thúc đẩy quyết định mua hàng", d: "Thiết kế hấp dẫn, thông tin rõ ràng giúp tác động tích cực đến hành vi mua sắm và gia tăng cơ hội bán hàng." },
      { icon: PackageCheck, t: "Tối ưu trải nghiệm khách hàng", d: "Kết hợp hài hòa giữa thẩm mỹ và công năng, đảm bảo khả năng bảo vệ, bảo quản và sử dụng sản phẩm thuận tiện." },
      { icon: Trophy, t: "Tạo lợi thế cạnh tranh", d: "Xây dựng hình ảnh khác biệt, nâng cao khả năng nhận diện và củng cố vị thế thương hiệu trên thị trường." },
    ],
  },
  "thiet-ke-banner": {
    title: "Giá trị chiến lược của thiết kế banner chuyên nghiệp",
    intro:
      "Banner không chỉ là ấn phẩm quảng cáo mà còn là công cụ truyền tải thông điệp, thu hút khách hàng và nâng cao hiệu quả truyền thông, góp phần thúc đẩy doanh số và xây dựng hình ảnh thương hiệu.",
    items: [
      { icon: Eye, t: "Thu hút sự chú ý", d: "Hình ảnh sáng tạo, màu sắc nổi bật và bố cục ấn tượng giúp tiếp cận khách hàng ngay từ cái nhìn đầu tiên." },
      { icon: Megaphone, t: "Truyền tải thông điệp", d: "Thể hiện nội dung quảng cáo một cách trực quan, rõ ràng và dễ ghi nhớ, giúp khách hàng nhanh chóng nắm bắt thông tin." },
      { icon: Fingerprint, t: "Nâng cao nhận diện thương hiệu", d: "Đồng bộ màu sắc, hình ảnh và phong cách thiết kế, góp phần xây dựng dấu ấn thương hiệu chuyên nghiệp." },
      { icon: MousePointerClick, t: "Thúc đẩy chuyển đổi", d: "Kết hợp thông điệp hấp dẫn và lời kêu gọi hành động rõ ràng, gia tăng cơ hội chuyển đổi khách hàng." },
      { icon: Share2, t: "Linh hoạt truyền thông đa kênh", d: "Dễ dàng ứng dụng trên website, mạng xã hội, quảng cáo trực tuyến, cửa hàng và các sự kiện." },
      { icon: BarChart3, t: "Tối ưu hiệu quả quảng cáo", d: "Thiết kế đúng mục tiêu và đối tượng khách hàng giúp nâng cao hiệu quả chiến dịch, tối ưu chi phí truyền thông." },
    ],
  },
  "thiet-ke-poster": {
    title: "Giá trị chiến lược của thiết kế poster chuyên nghiệp",
    intro:
      "Poster không chỉ là ấn phẩm truyền thông trực quan mà còn là công cụ giúp doanh nghiệp truyền tải thông điệp, tạo dấu ấn thương hiệu và tác động đến nhận thức, cảm xúc cũng như hành động của khách hàng.",
    items: [
      { icon: Eye, t: "Tạo ấn tượng thị giác", d: "Hình ảnh sáng tạo, màu sắc nổi bật và bố cục khoa học giúp thu hút sự chú ý ngay từ cái nhìn đầu tiên." },
      { icon: MessageSquareText, t: "Truyền tải thông điệp", d: "Chuyển hóa nội dung thành hình ảnh trực quan, giúp khách hàng nhanh chóng tiếp nhận và ghi nhớ thông tin." },
      { icon: Fingerprint, t: "Khẳng định nhận diện thương hiệu", d: "Đồng bộ ngôn ngữ thiết kế, màu sắc và hình ảnh, xây dựng dấu ấn riêng biệt cho doanh nghiệp." },
      { icon: Heart, t: "Kết nối cảm xúc", d: "Sử dụng hình ảnh và ý tưởng sáng tạo để khơi gợi cảm xúc, tăng sự quan tâm và gắn kết với khách hàng." },
      { icon: Target, t: "Thúc đẩy hành động", d: "Kết hợp thông điệp thuyết phục và lời kêu gọi hành động, gia tăng cơ hội tiếp cận và chuyển đổi khách hàng." },
      { icon: Megaphone, t: "Nâng cao hiệu quả truyền thông", d: "Phát huy hiệu quả quảng bá sản phẩm, dịch vụ, sự kiện và chiến dịch marketing trên nhiều nền tảng." },
    ],
  },
  "thiet-ke-name-card": {
    title: "Giá trị chiến lược của thiết kế Name Card",
    intro:
      "Name Card không chỉ cung cấp thông tin liên hệ mà còn đại diện cho hình ảnh, phong cách và sự chuyên nghiệp của cá nhân, doanh nghiệp trong mỗi cuộc gặp gỡ.",
    items: [
      { icon: Sparkles, t: "Tạo ấn tượng ban đầu", d: "Thể hiện sự chuyên nghiệp và tạo thiện cảm ngay từ lần gặp gỡ đầu tiên." },
      { icon: Fingerprint, t: "Khẳng định bản sắc", d: "Truyền tải phong cách cá nhân và dấu ấn nhận diện riêng của doanh nghiệp." },
      { icon: Handshake, t: "Mở rộng kết nối", d: "Tạo điều kiện trao đổi thông tin, phát triển mối quan hệ và cơ hội hợp tác kinh doanh." },
      { icon: BadgeCheck, t: "Nâng cao uy tín", d: "Xây dựng hình ảnh chỉn chu, đáng tin cậy trong mắt khách hàng và đối tác." },
      { icon: Brain, t: "Gia tăng khả năng ghi nhớ", d: "Thiết kế khác biệt giúp khách hàng dễ dàng ghi nhớ và nhận diện thương hiệu." },
      { icon: Layers, t: "Đồng bộ nhận diện", d: "Đảm bảo sự nhất quán với hệ thống nhận diện thương hiệu của doanh nghiệp." },
    ],
    slogan: "Danh thiếp tinh tế – Kết nối giá trị – Khẳng định vị thế.",
  },
  "thiet-ke-catalogue": {
    title: "Giá trị chiến lược của thiết kế Catalogue",
    intro:
      "Catalogue không chỉ giới thiệu sản phẩm và dịch vụ mà còn là công cụ hỗ trợ bán hàng, truyền tải năng lực và nâng cao hình ảnh thương hiệu một cách chuyên nghiệp.",
    items: [
      { icon: BookOpen, t: "Giới thiệu sản phẩm trực quan", d: "Hệ thống hóa thông tin sản phẩm, dịch vụ một cách khoa học, sinh động và dễ tiếp cận." },
      { icon: Gem, t: "Nâng tầm giá trị sản phẩm", d: "Hình ảnh chất lượng và bố cục chuyên nghiệp giúp nâng cao giá trị cảm nhận của khách hàng." },
      { icon: ShoppingCart, t: "Hỗ trợ bán hàng", d: "Cung cấp thông tin thuyết phục, hỗ trợ tư vấn và thúc đẩy quyết định mua hàng." },
      { icon: Factory, t: "Khẳng định năng lực", d: "Thể hiện quy mô, chất lượng, năng lực cung cấp sản phẩm và dịch vụ của doanh nghiệp." },
      { icon: Fingerprint, t: "Củng cố hình ảnh thương hiệu", d: "Xây dựng phong cách truyền thông nhất quán, chuyên nghiệp và khác biệt." },
      { icon: BarChart3, t: "Tối ưu hiệu quả marketing", d: "Phát huy giá trị truyền thông tại triển lãm, hội nghị, điểm bán và các nền tảng trực tuyến." },
    ],
    slogan: "Trình bày chuyên nghiệp – Thuyết phục khách hàng – Nâng tầm thương hiệu.",
  },
  "thiet-ke-backdrop": {
    title: "Giá trị chiến lược của thiết kế Backdrop",
    intro:
      "Backdrop không chỉ là phông nền trang trí mà còn là điểm nhấn nhận diện, góp phần định hình không gian, truyền tải thông điệp và nâng cao hình ảnh của sự kiện.",
    items: [
      { icon: Sparkles, t: "Tạo điểm nhấn không gian", d: "Thiết kế nổi bật giúp nâng cao tính thẩm mỹ và tạo ấn tượng cho không gian sự kiện." },
      { icon: Megaphone, t: "Truyền tải thông điệp", d: "Thể hiện rõ chủ đề, nội dung và tinh thần mà chương trình hướng đến." },
      { icon: Fingerprint, t: "Tăng cường nhận diện", d: "Làm nổi bật logo, màu sắc và hình ảnh đặc trưng của thương hiệu." },
      { icon: Camera, t: "Gia tăng giá trị truyền thông", d: "Tạo không gian chụp ảnh, check-in và lan tỏa hình ảnh sự kiện trên mạng xã hội." },
      { icon: PartyPopper, t: "Nâng tầm hình ảnh sự kiện", d: "Thể hiện sự đầu tư, chuyên nghiệp và quy mô của đơn vị tổ chức." },
      { icon: Heart, t: "Tạo dấu ấn trải nghiệm", d: "Góp phần xây dựng cảm xúc tích cực và lưu giữ những khoảnh khắc đáng nhớ." },
    ],
    slogan: "Kiến tạo không gian – Lan tỏa thông điệp – Ghi dấu sự kiện.",
  },
  "thiet-ke-tem-nhan-sticker": {
    title: "Giá trị chiến lược của thiết kế Tem nhãn, Sticker",
    intro:
      "Tem nhãn và sticker không chỉ cung cấp thông tin sản phẩm mà còn là công cụ nhận diện thương hiệu, nâng cao giá trị cảm nhận và tạo lợi thế cạnh tranh tại điểm bán.",
    items: [
      { icon: Eye, t: "Thu hút khách hàng", d: "Thiết kế bắt mắt giúp sản phẩm nổi bật và tạo ấn tượng giữa nhiều lựa chọn trên thị trường." },
      { icon: Fingerprint, t: "Tăng khả năng nhận diện", d: "Tạo dấu ấn riêng thông qua hình ảnh, màu sắc, kiểu dáng và phong cách thương hiệu." },
      { icon: Info, t: "Truyền tải thông tin", d: "Cung cấp thông tin sản phẩm rõ ràng, trực quan, giúp khách hàng dễ dàng tìm hiểu và lựa chọn." },
      { icon: Gem, t: "Nâng cao giá trị sản phẩm", d: "Tăng tính thẩm mỹ, sự chỉn chu và giá trị cảm nhận của sản phẩm." },
      { icon: ShieldCheck, t: "Xây dựng niềm tin", d: "Thông tin minh bạch và thiết kế chuyên nghiệp giúp củng cố uy tín trong mắt người tiêu dùng." },
      { icon: TrendingUp, t: "Thúc đẩy hiệu quả thương mại", d: "Tạo lợi thế cạnh tranh, hỗ trợ quảng bá và gia tăng cơ hội bán hàng." },
    ],
    slogan: "Tem nhãn khác biệt – Sản phẩm nổi bật – Thương hiệu vươn xa.",
  },
  "thiet-ke-menu": {
    title: "Giá trị chiến lược của thiết kế menu chuyên nghiệp",
    intro:
      "Menu không chỉ là bảng giới thiệu món ăn, đồ uống và giá bán mà còn là công cụ xây dựng hình ảnh thương hiệu, nâng cao trải nghiệm khách hàng và tối ưu hiệu quả kinh doanh cho nhà hàng, quán ăn, quán cà phê.",
    items: [
      { icon: Utensils, t: "Tạo ấn tượng thị giác", d: "Hình ảnh hấp dẫn, màu sắc hài hòa và bố cục tinh tế giúp kích thích vị giác, tạo thiện cảm với khách hàng." },
      { icon: Fingerprint, t: "Khẳng định phong cách thương hiệu", d: "Thể hiện bản sắc, phong cách ẩm thực và định vị thương hiệu thông qua ngôn ngữ thiết kế riêng biệt." },
      { icon: BookOpen, t: "Tối ưu trải nghiệm khách hàng", d: "Sắp xếp danh mục, hình ảnh và giá bán khoa học, giúp khách hàng dễ dàng tìm kiếm và lựa chọn món ăn." },
      { icon: TrendingUp, t: "Thúc đẩy doanh thu", d: "Bố trí chiến lược các món đặc trưng, món có lợi nhuận cao và combo ưu đãi nhằm gia tăng giá trị đơn hàng." },
      { icon: Gem, t: "Nâng tầm giá trị món ăn", d: "Thiết kế chỉn chu kết hợp hình ảnh chất lượng giúp nâng cao giá trị cảm nhận và sức hấp dẫn của món ăn." },
      { icon: Trophy, t: "Tạo lợi thế cạnh tranh", d: "Xây dựng hình ảnh chuyên nghiệp, khác biệt và tạo dấu ấn đáng nhớ trong trải nghiệm ẩm thực của khách hàng." },
    ],
  },
};

/** Thông điệp ngắn hiển thị trên ảnh danh mục ở trang chủ */
export const CATEGORY_MESSAGES: Record<string, string> = {
  "thiet-ke-logo": "Khẳng định bản sắc riêng",
  "thiet-ke-banner": "Thu hút ánh nhìn – Lan tỏa thông điệp",
  "thiet-ke-poster": "Truyền cảm hứng – Thúc đẩy hành động",
  "thiet-ke-name-card": "Danh thiếp tinh tế – Kết nối giá trị",
  "thiet-ke-catalogue": "Trình bày chuyên nghiệp – Nâng tầm thương hiệu",
  "thiet-ke-menu": "Đánh thức vị giác – Gia tăng doanh thu",
  "thiet-ke-backdrop": "Kiến tạo không gian – Ghi dấu sự kiện",
  "thiet-ke-tem-nhan-sticker": "Tem nhãn khác biệt – Sản phẩm nổi bật",
  "thiet-ke-bao-bi": "Bao bì ấn tượng – Thúc đẩy mua hàng",
};

/** Danh mục / sản phẩm nào dùng nội dung nào (theo slug) */
const ALIAS: Record<string, string> = {
  "thiet-ke-menu-nha-hang": "thiet-ke-menu",
  "thiet-ke-backdrop-su-kien": "thiet-ke-backdrop",
  "in-backdrop-su-kien": "thiet-ke-backdrop",
  "thiet-ke-tem-nhan-san-pham": "thiet-ke-tem-nhan-sticker",
  "thiet-ke-sticker-bo-10-mau": "thiet-ke-tem-nhan-sticker",
  "in-tem-decal-cuon": "thiet-ke-tem-nhan-sticker",
  "in-name-card-hop-100-cai": "thiet-ke-name-card",
  "thiet-ke-catalogue-12-trang": "thiet-ke-catalogue",
  "in-catalogue-a4-cuon": "thiet-ke-catalogue",
  "thiet-ke-poster-su-kien": "thiet-ke-poster",
  "in-poster-a2": "thiet-ke-poster",
  "thiet-ke-banner-facebook": "thiet-ke-banner",
  "thiet-ke-banner-in-kho-lon": "thiet-ke-banner",
  "thiet-ke-logo-co-ban": "thiet-ke-logo",
  "thiet-ke-logo-bo-nhan-dien": "thiet-ke-logo",
  "in-tem-nhan-bao-bi": "bao-bi",
  "thiet-ke-bao-bi": "bao-bi",
  "in-hop-giay-ivory": "bao-bi",
  "in-tui-giay-quai-xoan": "bao-bi",
  "thiet-ke-hop-giay": "bao-bi",
  "thiet-ke-tui-giay": "bao-bi",
};

export default function CategoryValues({ slug, boxed = false }: { slug: string; boxed?: boolean }) {
  const c = CONTENT[ALIAS[slug] ?? slug];
  if (!c) return null;
  return (
    <section className={boxed ? "mt-12 rounded-3xl bg-navy-950 p-7 text-white sm:p-10" : "bg-navy-950 py-14 text-white"}>
      <div className={boxed ? "" : "container-x"}>
        <h2 className="text-xl font-extrabold uppercase tracking-wide sm:text-2xl">{c.title}</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-navy-100">{c.intro}</p>
        <div className="mt-10 grid gap-x-12 gap-y-9 sm:grid-cols-2">
          {c.items.map(({ icon: Icon, t, d }) => (
            <div key={t}>
              <Icon size={34} strokeWidth={1.5} className="text-accent" aria-hidden />
              <h3 className="mt-3 font-bold uppercase tracking-wide">{t}</h3>
              <p className="mt-2 max-w-md leading-relaxed text-navy-100">{d}</p>
            </div>
          ))}
        </div>
        {c.slogan && (
          <p className="mt-10 border-t border-white/10 pt-6 font-semibold">
            <span className="text-accent">Slogan:</span> {c.slogan}
          </p>
        )}
      </div>
    </section>
  );
}
