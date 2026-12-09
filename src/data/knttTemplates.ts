import { ExamDocument, GenreSpec, GradeLevel, WritingPairing } from '../types/exam';

export const ESSAY_SPEC_NLXH = {
  machNoiDung: 'Bài văn nghị luận xã hội (Một vấn đề xã hội)',
  nhanBiet: [
    'Xác định được yêu cầu về nội dung và hình thức của bài văn nghị luận.',
    'Mô tả được vấn đề xã hội và những dấu hiệu, biểu hiện của vấn đề xã hội trong bài viết.',
    'Xác định rõ được mục đích, đối tượng nghị luận.',
    'Đảm bảo cấu trúc, bố cục của một văn bản nghị luận.',
  ],
  thongHieu: [
    'Giải thích được những khái niệm liên quan đến vấn đề nghị luận.',
    'Trình bày rõ quan điểm và hệ thống các luận điểm.',
    'Kết hợp được lí lẽ và dẫn chứng để tạo tính chặt chẽ, logic của mỗi luận điểm.',
    'Cấu trúc chặt chẽ, có mở đầu và kết thúc gây ấn tượng; sử dụng các lí lẽ và bằng chứng thuyết phục, chính xác, tin cậy, thích hợp, đầy đủ; đảm bảo chuẩn chính tả, ngữ pháp tiếng Việt.',
  ],
  vanDung: [
    'Đánh giá được ý nghĩa, ảnh hưởng của vấn đề đối với con người, xã hội.',
    'Nêu được những bài học, những đề nghị, khuyến nghị rút ra từ vấn đề bàn luận.',
  ],
  vanDungCao: [
    'Sử dụng kết hợp các phương thức miêu tả, biểu cảm, tự sự,… để tăng sức thuyết phục cho bài viết.',
    'Vận dụng hiệu quả những kiến thức Tiếng Việt để tăng tính thuyết phục, sức hấp dẫn cho bài viết.',
  ],
};

export const ESSAY_SPEC_NLVH = {
  machNoiDung: 'Bài văn nghị luận văn học (Phân tích, đánh giá tác phẩm/đoạn trích)',
  nhanBiet: [
    'Xác định được yêu cầu về nội dung và hình thức của bài văn nghị luận văn học.',
    'Giới thiệu được đầy đủ thông tin chính về tên tác phẩm, tác giả, thể loại và vấn đề nghị luận.',
    'Xác định rõ được mục đích, đối tượng nghị luận.',
    'Đảm bảo cấu trúc, bố cục của một văn bản nghị luận văn học.',
  ],
  thongHieu: [
    'Trình bày được những nội dung khái quát của tác phẩm văn học (chủ đề, tư tưởng, cốt truyện/mạch cảm xúc).',
    'Triển khai vấn đề nghị luận thành những luận điểm phù hợp; phân tích được những nét đặc sắc về nội dung và hình thức nghệ thuật.',
    'Kết hợp được lí lẽ và dẫn chứng tiêu biểu từ văn bản để tạo tính chặt chẽ, logic của mỗi luận điểm.',
    'Cấu trúc chặt chẽ, có mở đầu và kết thúc gây ấn tượng; diễn đạt trong sáng, đúng chuẩn chính tả, ngữ pháp tiếng Việt.',
  ],
  vanDung: [
    'Đánh giá được ý nghĩa, giá trị nhận thức, giáo dục, thẩm mĩ của tác phẩm đối với người đọc.',
    'Biết liên hệ, so sánh, mở rộng với các tác phẩm khác hoặc thực tiễn đời sống để làm sâu sắc vấn đề.',
  ],
  vanDungCao: [
    'Sử dụng kết hợp các phương thức miêu tả, biểu cảm, tự sự,… để tăng sức thuyết phục cho bài viết.',
    'Vận dụng hiệu quả kiến thức lí luận văn học và tiếng Việt để bài viết có chiều sâu, giàu tính thuyết phục.',
  ],
};

export const PARAGRAPH_SPEC_NLXH = {
  machNoiDung: 'Đoạn văn nghị luận xã hội (Một khía cạnh của vấn đề xã hội)',
  description:
    'Vận dụng kiến thức, trải nghiệm về đời sống và kĩ năng tạo lập văn bản nghị luận để trình bày quan điểm cá nhân về một khía cạnh của vấn đề xã hội đặt ra từ ngữ liệu đọc hiểu hoặc đời sống thực tiễn.',
};

export const KNTT_GENRE_SPECS: GenreSpec[] = [
  // LỚP 12 - KNTT (Mặc định khớp 100% mẫu Đề 54)
  {
    id: 'kntt12_truyen_hien_dai',
    grade: '12',
    label: 'Truyện ngắn / Tiểu thuyết hiện đại',
    knttLessonRef: 'Ngữ văn 12 KNTT — Bài 1: Khả năng lớn lao của tiểu thuyết',
    machNoiDungDoc: 'Đọc hiểu Truyện ngắn/tiểu thuyết hiện đại (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Truyện, theo đặc trưng thể loại)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được một số yếu tố của văn bản truyện ngắn/tiểu thuyết hiện đại trong việc thể hiện nội dung văn bản.',
      'Biết liên hệ, mở rộng vấn đề để hiểu sâu hơn văn bản được đọc.',
    ],
    nhanBietIndicators: [
      'Nhận biết được nhân vật người kể chuyện, ngôi kể, điểm nhìn trong truyện ngắn và tiểu thuyết (hiện đại hoặc hậu hiện đại).',
      'Nhận biết được một số yếu tố của truyện ngắn và tiểu thuyết (hiện đại hoặc hậu hiện đại) như: diễn biến tâm lí, hành động của nhân vật.',
      'Nhận biết được đề tài, đặc điểm ngôn ngữ, thủ pháp nghệ thuật của truyện ngắn, tiểu thuyết hiện đại / hậu hiện đại.',
      'Nhận biết được các dấu hiệu hiện đại hoặc hậu hiện đại trong tiểu thuyết và truyện ngắn.',
    ],
    thongHieuIndicators: [
      'Tóm tắt được cốt truyện.',
      'Phân tích được những đặc điểm của nhân vật truyện ngắn, tiểu thuyết hiện đại / hậu hiện đại.',
      'Lí giải vai trò, ý nghĩa của nhân vật với chủ đề, tư tưởng của tác phẩm.',
      'Lí giải được ý nghĩa, tác dụng của những chi tiết quan trọng trong tác phẩm; phân tích được tác dụng của những yếu tố hậu hiện đại (nếu có) trong tác phẩm.',
      'Nêu được chủ đề, tư tưởng, thông điệp của văn bản; phân tích được sự phù hợp giữa người kể chuyện, điểm nhìn trong việc thể hiện chủ đề của văn bản.',
      'Phát hiện và lí giải được giá trị nhận thức, giáo dục và thẩm mĩ; giá trị văn hoá, triết lí nhân sinh từ tác phẩm.',
      'Phân tích được quan điểm của người viết về lịch sử, văn hoá được thể hiện trong văn bản.',
      'Hiểu và lí giải được một số đặc điểm cơ bản của phong cách văn học (nếu có) thể hiện trong tác phẩm.',
    ],
    vanDungIndicators: [
      'Vận dụng được kinh nghiệm đọc, trải nghiệm về cuộc sống và kiến thức văn học để đánh giá, phê bình văn bản truyện ngắn và tiểu thuyết (hiện đại/ hậu hiện đại), thể hiện được cảm xúc, suy nghĩ của cá nhân về tác phẩm.',
      'Đánh giá được giá trị nhận thức, giáo dục và thẩm mĩ của tác phẩm.',
    ],
    paragraphSpecDescription:
      'Vận dụng kinh nghiệm đọc, trải nghiệm văn học, hiểu biết về lịch sử, văn hoá để nhận xét, đánh giá về ý nghĩa, giá trị của tác phẩm/ một chi tiết, lí giải quan điểm của tác giả, đánh giá khả năng tác động của văn học đối với người đọc',
  },
  {
    id: 'kntt12_tho_tuong_trung',
    grade: '12',
    label: 'Thơ có yếu tố tượng trưng, siêu thực',
    knttLessonRef: 'Ngữ văn 12 KNTT — Bài 2: Những thế giới thơ',
    machNoiDungDoc: 'Đọc hiểu Thơ hiện đại có yếu tố tượng trưng, siêu thực (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Thơ, theo đặc trưng thể loại)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được một số yếu tố của thơ hiện đại có yếu tố tượng trưng, siêu thực trong việc thể hiện nội dung văn bản.',
      'Biết liên hệ, mở rộng vấn đề để hiểu sâu hơn văn bản được đọc.',
    ],
    nhanBietIndicators: [
      'Nhận biết được thể thơ, nhân vật trữ tình, chủ thể trữ tình trong bài thơ.',
      'Nhận biết được đề tài, ngôn ngữ, hình ảnh mang tính tượng trưng, siêu thực trong bài thơ.',
      'Nhận biết được các biện pháp tu từ, nhịp điệu, vần, nhạc tính được sử dụng trong bài thơ.',
      'Nhận biết được cảm hứng chủ đạo, mạch cảm xúc của bài thơ.',
    ],
    thongHieuIndicators: [
      'Phân tích được ý nghĩa, tác dụng của các hình ảnh biểu tượng, yếu tố tượng trưng hoặc siêu thực trong bài thơ.',
      'Phân tích được tác dụng của biện pháp tu từ, ngôn ngữ, nhịp điệu trong việc biểu đạt cảm xúc, tư tưởng.',
      'Nêu được chủ đề, tư tưởng, thông điệp và tình cảm của tác giả thể hiện qua bài thơ.',
      'Phát hiện và lí giải được giá trị nhận thức, giáo dục và thẩm mĩ; nét đặc sắc về phong cách nghệ thuật (nếu có) của tác phẩm.',
    ],
    vanDungIndicators: [
      'Vận dụng được kinh nghiệm đọc, trải nghiệm về cuộc sống và kiến thức văn học để đánh giá, phê bình văn bản thơ, thể hiện được cảm xúc, suy nghĩ của cá nhân về tác phẩm.',
      'Đánh giá được khả năng tác động của tác phẩm thơ đối với người đọc và tiến bộ xã hội theo quan điểm cá nhân.',
    ],
    paragraphSpecDescription:
      'Vận dụng kinh nghiệm đọc, trải nghiệm văn học để phân tích, đánh giá giá trị nội dung và đặc sắc nghệ thuật của một đoạn thơ, hình ảnh biểu tượng hoặc yếu tố tượng trưng trong bài thơ.',
  },
  {
    id: 'kntt12_nghi_luan',
    grade: '12',
    label: 'Văn bản nghị luận',
    knttLessonRef: 'Ngữ văn 12 KNTT — Bài 3: Lập luận trong văn bản nghị luận',
    machNoiDungDoc: 'Đọc hiểu Văn bản nghị luận (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận (theo yêu cầu vấn đề đặt ra từ văn bản)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được luận đề, hệ thống luận điểm, lí lẽ, bằng chứng và nghệ thuật lập luận của văn bản nghị luận.',
      'Biết liên hệ, mở rộng và bày tỏ quan điểm cá nhân trước vấn đề được bàn luận.',
    ],
    nhanBietIndicators: [
      'Nhận biết được luận đề, hệ thống luận điểm, lí lẽ và bằng chứng tiêu biểu trong văn bản nghị luận.',
      'Nhận biết được mục đích, thái độ, tình cảm của người viết trong văn bản.',
      'Nhận biết được các thao tác nghị luận, phương thức biểu đạt kết hợp và biện pháp tu từ được sử dụng.',
    ],
    thongHieuIndicators: [
      'Phân tích được mối quan hệ giữa các luận điểm, lí lẽ và bằng chứng; vai trò của chúng trong việc làm sáng tỏ luận đề.',
      'Phân tích được hiệu quả của các biện pháp tu từ, cách diễn đạt, yếu tố khẳng định và phủ định trong lập luận.',
      'Xác định được quan điểm, tư tưởng, thông điệp và giá trị thực tiễn của văn bản nghị luận.',
    ],
    vanDungIndicators: [
      'Thể hiện được thái độ đồng tình hay phản đối trước quan điểm của người viết, có lí giải thuyết phục.',
      'Rút ra được bài học nhận thức, hành động cho bản thân và liên hệ với bối cảnh đời sống đương đại.',
    ],
    paragraphSpecDescription:
      'Vận dụng kĩ năng lập luận để bàn luận, đánh giá một luận điểm hoặc vấn đề gợi ra từ văn bản nghị luận đọc hiểu.',
  },
  {
    id: 'kntt12_ki_hai_kich',
    grade: '12',
    label: 'Phóng sự / Nhật kí / Hồi kí / Hài kịch',
    knttLessonRef: 'Ngữ văn 12 KNTT — Bài 5 & Bài 7: Hài kịch và Tác phẩm kí',
    machNoiDungDoc: 'Đọc hiểu Phóng sự / Hồi kí / Nhật kí / Hài kịch (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Kí / Hài kịch, theo đặc trưng thể loại)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được đặc trưng thể loại kí (tính phi hư cấu, sự kiện, cái tôi trữ tình) hoặc hài kịch (xung đột, hành động, ngôn ngữ trào phúng).',
      'Biết liên hệ, mở rộng để đánh giá giá trị hiện thực và nhân văn của văn bản.',
    ],
    nhanBietIndicators: [
      'Nhận biết được thể loại, đề tài, nhân vật, sự kiện xác thực (tính phi hư cấu) hoặc xung đột kịch trong văn bản.',
      'Nhận biết được ngôi kể, điểm nhìn, chi tiết miêu tả/tự sự hoặc thủ pháp trào phúng, lời thoại trong văn bản.',
      'Nhận biết được thái độ, cảm xúc chủ đạo của tác giả.',
    ],
    thongHieuIndicators: [
      'Phân tích được sự kết hợp giữa tính phi hư cấu với thủ pháp nghệ thuật (miêu tả, trần thuật, biểu cảm) hoặc ý nghĩa tiếng cười phê phán trong hài kịch.',
      'Lí giải được ý nghĩa của các chi tiết, sự kiện tiêu biểu đối với việc thể hiện chủ đề và tư tưởng tác phẩm.',
      'Nêu được giá trị nhận thức, lịch sử, văn hoá và thông điệp của văn bản.',
    ],
    vanDungIndicators: [
      'Vận dụng trải nghiệm cuộc sống và kiến thức văn học để đánh giá giá trị hiện thực, nhân đạo của văn bản.',
      'Liên hệ vấn đề đặt ra trong văn bản với đời sống đương đại và rút ra suy ngẫm của cá nhân.',
    ],
    paragraphSpecDescription:
      'Vận dụng hiểu biết về đặc trưng thể loại kí hoặc hài kịch để nhận xét, đánh giá một phương diện nội dung hoặc nghệ thuật đặc sắc của văn bản đọc hiểu.',
  },
  {
    id: 'kntt12_van_ban_thong_tin',
    grade: '12',
    label: 'Văn bản thông tin tổng hợp',
    knttLessonRef: 'Ngữ văn 12 KNTT — Bài 8: Dữ liệu trong văn bản thông tin',
    machNoiDungDoc: 'Đọc hiểu Văn bản thông tin (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận (về vấn đề gợi ra từ văn bản thông tin)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được thông tin chính, dữ liệu, bố cục và phương tiện giao tiếp trong văn bản thông tin.',
      'Biết đánh giá tính cập nhật, độ tin cậy của dữ liệu và liên hệ với thực tiễn cuộc sống.',
    ],
    nhanBietIndicators: [
      'Nhận biết được đề tài, thông tin cơ bản, nhan đề, sa-pô, đề mục và các phương tiện phi ngôn ngữ (nếu có).',
      'Nhận biết được cách triển khai dữ liệu, số liệu, dẫn nguồn thông tin trong văn bản.',
      'Nhận biết được mục đích và đối tượng tiếp nhận của văn bản thông tin.',
    ],
    thongHieuIndicators: [
      'Phân tích được mối liên hệ giữa các chi tiết, dữ liệu với thông tin cơ bản và quan điểm của người viết.',
      'Đánh giá được tác dụng của cách trình bày bố cục, ngôn ngữ và các yếu tố hỗ trợ thông tin.',
      'Rút ra được thông điệp, ý nghĩa xã hội từ các dữ liệu trong văn bản.',
    ],
    vanDungIndicators: [
      'Đánh giá được tính mới mẻ, cập nhật, độ tin cậy của thông tin và tác động của văn bản đối với cộng đồng.',
      'Đề xuất được thái độ ứng xử hoặc giải pháp thiết thực từ vấn đề văn bản đề cập.',
    ],
    paragraphSpecDescription:
      'Vận dụng thông tin từ văn bản đọc hiểu và hiểu biết xã hội để viết đoạn văn nghị luận bày tỏ quan điểm cá nhân về một vấn đề đời sống.',
  },

  // LỚP 11 - KNTT
  {
    id: 'kntt11_truyen_ngan',
    grade: '11',
    label: 'Truyện ngắn hiện đại (Lớp 11)',
    knttLessonRef: 'Ngữ văn 11 KNTT — Bài 1: Câu chuyện và điểm nhìn trong truyện kể',
    machNoiDungDoc: 'Đọc hiểu Truyện ngắn hiện đại (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Truyện ngắn, theo đặc trưng thể loại)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được câu chuyện, mạch truyện, người kể chuyện, điểm nhìn và nhân vật trong truyện ngắn.',
      'Biết liên hệ, mở rộng để rút ra thông điệp nhân văn của tác phẩm.',
    ],
    nhanBietIndicators: [
      'Nhận biết được ngôi kể, người kể chuyện và sự dịch chuyển điểm nhìn trong truyện ngắn.',
      'Nhận biết được các sự kiện chính, tình huống truyện, lời người kể chuyện và lời nhân vật.',
      'Nhận biết được đề tài, không gian, thời gian nghệ thuật của văn bản.',
    ],
    thongHieuIndicators: [
      'Phân tích được đặc điểm, diễn biến tâm lí nhân vật và ý nghĩa của tình huống truyện.',
      'Phân tích được vai trò của điểm nhìn và sự dịch chuyển điểm nhìn trong việc thể hiện chủ đề.',
      'Nêu được chủ đề, tư tưởng, thông điệp nhân văn mà tác giả gửi gắm.',
    ],
    vanDungIndicators: [
      'Đánh giá được ý nghĩa, giá trị nhận thức, giáo dục và thẩm mĩ của tác phẩm truyện ngắn.',
      'Liên hệ với trải nghiệm bản thân hoặc đời sống hiện nay để bày tỏ suy nghĩ sâu sắc.',
    ],
    paragraphSpecDescription:
      'Vận dụng hiểu biết về câu chuyện, nhân vật và điểm nhìn trần thuật để phân tích, đánh giá một phương diện nội dung hoặc nghệ thuật của truyện ngắn đọc hiểu.',
  },
  {
    id: 'kntt11_tho_tru_tinh',
    grade: '11',
    label: 'Thơ trữ tình có yếu tố tượng trưng (Lớp 11)',
    knttLessonRef: 'Ngữ văn 11 KNTT — Bài 2: Cấu tứ và hình ảnh trong thơ trữ tình',
    machNoiDungDoc: 'Đọc hiểu Thơ trữ tình có yếu tố tượng trưng (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Thơ trữ tình, cấu tứ và hình ảnh)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được cấu tứ, hình ảnh, yếu tố tượng trưng và ngôn ngữ trong thơ trữ tình.',
      'Biết cảm thụ, liên hệ và đánh giá giá trị thẩm mĩ của bài thơ.',
    ],
    nhanBietIndicators: [
      'Nhận biết được thể thơ, nhân vật trữ tình, đề tài và hình ảnh trung tâm của bài thơ.',
      'Nhận biết được các yếu tố tượng trưng, biện pháp tu từ, vần, nhịp trong bài thơ.',
      'Nhận biết được mạch cảm xúc và cảm hứng chủ đạo của văn bản.',
    ],
    thongHieuIndicators: [
      'Phân tích được cấu tứ độc đáo và ý nghĩa của hệ thống hình ảnh mang tính tượng trưng.',
      'Lí giải được hiệu quả nghệ thuật của từ ngữ, biện pháp tu từ và nhạc điệu thơ.',
      'Nêu được chủ đề, tư tưởng, vẻ đẹp tâm hồn của chủ thể trữ tình.',
    ],
    vanDungIndicators: [
      'Đánh giá được giá trị thẩm mĩ và sức lay động của bài thơ đối với người đọc.',
      'Bày tỏ cảm xúc, suy ngẫm cá nhân từ thông điệp mà bài thơ gợi ra.',
    ],
    paragraphSpecDescription:
      'Vận dụng hiểu biết về cấu tứ, hình ảnh và ngôn ngữ thơ trữ tình để viết đoạn văn phân tích, đánh giá một nét đặc sắc của bài thơ đọc hiểu.',
  },
  {
    id: 'kntt11_nghi_luan',
    grade: '11',
    label: 'Văn bản nghị luận (Lớp 11)',
    knttLessonRef: 'Ngữ văn 11 KNTT — Bài 3: Cấu trúc của văn bản nghị luận',
    machNoiDungDoc: 'Đọc hiểu Văn bản nghị luận (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận (về vấn đề gợi ra từ văn bản)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được cấu trúc, luận đề, luận điểm, lí lẽ và bằng chứng của văn bản nghị luận.',
      'Biết phản hồi, đánh giá quan điểm của tác giả và liên hệ thực tiễn.',
    ],
    nhanBietIndicators: [
      'Nhận biết được luận đề, các luận điểm chính, lí lẽ và bằng chứng trong văn bản.',
      'Nhận biết được yếu tố biểu cảm, tự sự hoặc thuyết minh kết hợp trong văn bản nghị luận.',
      'Nhận biết được thái độ, quan điểm của người viết.',
    ],
    thongHieuIndicators: [
      'Phân tích được cách tổ chức mạch lạc giữa luận đề, luận điểm, lí lẽ và bằng chứng.',
      'Lí giải được vai trò của yếu tố biểu cảm và các biện pháp tu từ trong việc tăng sức thuyết phục.',
      'Khái quát được thông điệp, ý nghĩa xã hội hoặc văn hoá của văn bản.',
    ],
    vanDungIndicators: [
      'Đánh giá tính thuyết phục của lập luận và bày tỏ quan điểm đồng tình hay phản biện của cá nhân.',
      'Liên hệ thực tế đời sống để rút ra bài học nhận thức và hành động.',
    ],
    paragraphSpecDescription:
      'Vận dụng kĩ năng nghị luận để bàn luận, trình bày quan điểm cá nhân về một vấn đề có ý nghĩa gợi ra từ văn bản đọc hiểu.',
  },

  // LỚP 10 - KNTT
  {
    id: 'kntt10_than_thoai_su_thi',
    grade: '10',
    label: 'Thần thoại / Sử thi / Truyện kể (Lớp 10)',
    knttLessonRef: 'Ngữ văn 10 KNTT — Bài 1 & Bài 4: Sức hấp dẫn của truyện kể & Sử thi',
    machNoiDungDoc: 'Đọc hiểu Thần thoại / Sử thi / Truyện kể (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Truyện kể / Sử thi)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được không gian, thời gian, cốt truyện, nhân vật anh hùng/thần linh và lời kể trong thần thoại/sử thi/truyện kể.',
      'Biết liên hệ với giá trị văn hoá cộng đồng và bài học cuộc sống hôm nay.',
    ],
    nhanBietIndicators: [
      'Nhận biết được thể loại, không gian, thời gian, cốt truyện và nhân vật trung tâm của văn bản.',
      'Nhận biết được ngôi kể, lời người kể chuyện, lời nhân vật và các chi tiết kì ảo, phóng đại.',
      'Nhận biết được đề tài và cảm hứng chủ đạo của văn bản.',
    ],
    thongHieuIndicators: [
      'Phân tích được đặc điểm tính cách, vẻ đẹp của nhân vật và ý nghĩa của các chi tiết tiêu biểu.',
      'Lí giải được tác dụng của chi tiết kì ảo/phóng đại hoặc nghệ thuật trần thuật trong việc thể hiện chủ đề.',
      'Nêu được chủ đề, tư tưởng, khát vọng cộng đồng thể hiện qua văn bản.',
    ],
    vanDungIndicators: [
      'Đánh giá được giá trị văn hoá, lịch sử và ý nghĩa nhân văn của tác phẩm đối với hôm nay.',
      'Liên hệ thực tế để rút ra bài học về bản lĩnh, trách nhiệm hoặc khát vọng sống của con người.',
    ],
    paragraphSpecDescription:
      'Vận dụng hiểu biết về đặc trưng truyện kể/sử thi để phân tích, đánh giá vẻ đẹp nhân vật hoặc ý nghĩa một chi tiết tiêu biểu trong văn bản.',
  },
  {
    id: 'kntt10_tho_duong_tu_do',
    grade: '10',
    label: 'Thơ Đường luật / Thơ tự do (Lớp 10)',
    knttLessonRef: 'Ngữ văn 10 KNTT — Bài 2: Vẻ đẹp của thơ ca',
    machNoiDungDoc: 'Đọc hiểu Thơ Đường luật / Thơ tự do (ngữ liệu ngoài SGK)',
    paragraphTargetLabel: 'Đoạn văn nghị luận văn học (Thơ ca, vẻ đẹp ngôn từ và hình ảnh)',
    docHieuEvalCriteria: [
      'Nhận biết và phân tích được giá trị thẩm mĩ của vần, nhịp, hình ảnh, từ ngữ, biện pháp tu từ và cảm hứng chủ đạo trong bài thơ.',
      'Biết cảm thụ và bày tỏ suy nghĩ cá nhân về thông điệp của bài thơ.',
    ],
    nhanBietIndicators: [
      'Nhận biết được thể thơ, chủ thể trữ tình, vần, nhịp và hình ảnh nổi bật trong bài thơ.',
      'Nhận biết được các biện pháp tu từ, từ ngữ giàu sức gợi hình, gợi cảm.',
      'Nhận biết được đề tài và mạch cảm xúc của bài thơ.',
    ],
    thongHieuIndicators: [
      'Phân tích được ý nghĩa, giá trị biểu cảm của từ ngữ, hình ảnh và các biện pháp tu từ.',
      'Lí giải được tình cảm, cảm xúc và tư tưởng của tác giả thể hiện qua bài thơ.',
      'Nêu được chủ đề và vẻ đẹp thẩm mĩ đặc trưng của bài thơ.',
    ],
    vanDungIndicators: [
      'Nêu được ấn tượng, cảm xúc và suy ngẫm của bản thân trước thông điệp bài thơ gợi ra.',
      'Liên hệ với cuộc sống hiện đại để thấy giá trị bồi đắp tâm hồn của thơ ca.',
    ],
    paragraphSpecDescription:
      'Vận dụng hiểu biết về đặc trưng thể loại thơ để phân tích, đánh giá vẻ đẹp nội dung và nghệ thuật của một hình ảnh hoặc đoạn thơ tiêu biểu.',
  },
];

export function getGenresByGrade(grade: GradeLevel): GenreSpec[] {
  return KNTT_GENRE_SPECS.filter((g) => g.grade === grade);
}

export function getGenreById(genreId: string): GenreSpec {
  return KNTT_GENRE_SPECS.find((g) => g.id === genreId) ?? KNTT_GENRE_SPECS[0];
}

export function buildSpecFromSelection(genre: GenreSpec, pairing: WritingPairing) {
  const isDefaultPairing = pairing === 'nlvh_2_nlxh_4';
  const essaySpec = isDefaultPairing ? ESSAY_SPEC_NLXH : ESSAY_SPEC_NLVH;
  return {
    machNoiDungDoc: genre.machNoiDungDoc,
    nhanBietIndicators: [...genre.nhanBietIndicators],
    thongHieuIndicators: [...genre.thongHieuIndicators],
    vanDungIndicators: [...genre.vanDungIndicators],
    paragraphMachNoiDung: isDefaultPairing
      ? genre.paragraphTargetLabel
      : PARAGRAPH_SPEC_NLXH.machNoiDung,
    paragraphSpecDesc: isDefaultPairing
      ? genre.paragraphSpecDescription
      : PARAGRAPH_SPEC_NLXH.description,
    essayMachNoiDung: essaySpec.machNoiDung,
    essayNhanBiet: [...essaySpec.nhanBiet],
    essayThongHieu: [...essaySpec.thongHieu],
    essayVanDung: [...essaySpec.vanDung],
    essayVanDungCao: [...essaySpec.vanDungCao],
  };
}

/**
 * Canonical Sample Exam matching MA_TRAN_54_10e736df.pdf 100% in structure,
 * table layout, point distribution, and KNTT Grade 12 Modern Short Story genre.
 */
export const SAMPLE_EXAM_DE_54: ExamDocument = {
  id: 'sample-de-54',
  updatedAt: new Date().toISOString(),
  departmentName: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO',
  schoolName: 'TRƯỜNG THPT',
  examCode: 'ĐỀ 54',
  examTitle: 'ĐỀ THAM KHẢO KÌ THI TN.THPT',
  subjectName: 'NGỮ VĂN',
  schoolYear: 'Năm học 2025 - 2026',
  durationMinutes: 120,
  grade: '12',
  genreId: 'kntt12_truyen_hien_dai',
  writingPairing: 'nlvh_2_nlxh_4',
  spec: buildSpecFromSelection(KNTT_GENRE_SPECS[0], 'nlvh_2_nlxh_4'),
  reading: {
    passageTitle: 'BẾN ĐÒ CHIỀU CUỐI NĂM',
    passageParagraphs: [
      'Chiều ba mươi Tết, con sông nhỏ trước bến Bãi Dâu trôi lững lờ như cố níu lại chút nắng nhạt cuối cùng của năm cũ. Ông Tám chèo đò ngồi co ro trong chiếc áo bông cũ đã bạc màu ở hai bên khuỷu tay, mắt nheo nheo nhìn về phía bờ bên kia. Từ trưa đến giờ, con đò gỗ chỉ chở vỏn vẹn ba chuyến khách. Người ta giờ đi cầu bê tông ở thượng nguồn hết cả, nhanh hơn, tiện hơn, chẳng còn mấy ai nhớ cái bến nước lầy lội này.',
      'Thằng Hùng, con trai út của ông, mấy lần từ phố gọi về bảo: "Bố bỏ cái bến đò ấy đi, lên đây ở với vợ chồng con cho đỡ vất vả. Giờ còn ai đi đò ngang nữa đâu". Ông Tám chỉ ậm ừ cho qua chuyện. Không phải ông tiếc mấy đồng bạc lẻ tiền đò. Ông chỉ nghĩ, ở xóm bãi bên kia vẫn còn bà Tư bán lá dong già yếu, vẫn còn mấy đứa nhỏ nhà nghèo đi học trường huyện phải cắt đường tắt qua sông, và nhất là chiều cuối năm, nhỡ có người đi làm ăn xa trở về muộn, lỡ chuyến xe đò trên cầu lớn, lại tìm về bến cũ như ngày xưa.',
      'Gió bấc tràn qua mặt sông, mang theo mùi khói rơm đốt đồng và hương trầm thoang thoảng từ mấy nếp nhà ven đê. Khi ông Tám vừa định rút sào đẩy thuyền vào lạch nghỉ Tết thì phía bên kia bờ bỗng có tiếng gọi với qua màn sương bảng lảng: "Bác lái đò ơi! Chờ cháu với!".',
      'Ông vội vàng buông sào, đôi tay gân guốc bám chặt mái chèo đẩy mũi thuyền rẽ nước. Trên bờ cát ướt là một cô gái trẻ khoác chiếc ba lô sờn vai, tay ôm chặt cành đào phai nhỏ xíu đã rụng mất vài cánh vì gió lạnh. Bước xuống khoang đò, cô thở hổn hển, đôi mắt đỏ hoe nhưng ánh lên niềm vui khó tả: "Cháu bắt xe muộn, cứ sợ bến không còn đò nữa. May quá bác vẫn còn ở đây!".',
      'Ông Tám không nói gì, chỉ khẽ mỉm cười, nụ cười hằn sâu những vết chân chim hiền hậu. Ông cúi xuống lấy chiếc áo tơi vắt ở mũi thuyền đưa cho cô khoác đỡ lạnh, rồi thong thả khua mái chèo. Con đò lặng lẽ rẽ dòng nước đục, đưa người khách cuối cùng của năm cũ sang bờ bên kia, nơi ánh đèn bếp hồng đã bắt đầu sáng rực sau lũy tre làng. Trong khoảnh khắc ấy, ông Tám chợt thấy lòng mình ấm lạ — có những điều tưởng chừng đã cũ kĩ giữa dòng chảy vội vã của thời đại, nhưng chừng nào còn có người cần đến, chừng ấy sự kiên nhẫn lặng thầm vẫn giữ nguyên giá trị của nó.',
    ],
    passageSource: '(Trích truyện ngắn "Bến đò chiều cuối năm" – Tuyển tập Truyện ngắn đương đại Việt Nam, NXB Văn học, 2023)',
    docHieuEvalCriteria: [...KNTT_GENRE_SPECS[0].docHieuEvalCriteria],
    questions: [
      {
        number: 1,
        level: 'Nhận biết',
        points: '0,5',
        prompt: 'Xác định ngôi kể và điểm nhìn trần thuật được sử dụng trong văn bản trên.',
        answerLines: [
          '- Ngôi kể: ngôi thứ ba.',
          '- Điểm nhìn trần thuật: chủ yếu đặt ở nhân vật ông Tám (kết hợp điểm nhìn của người kể chuyện toàn tri).',
        ],
        scoringSteps: [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 0,5 điểm',
          'Trả lời đúng 01 ý (ngôi kể hoặc điểm nhìn): 0,25 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ],
      },
      {
        number: 2,
        level: 'Nhận biết',
        points: '0,5',
        prompt: 'Chỉ ra lí do khiến ông Tám vẫn kiên trì bám trụ ở bến đò Bãi Dâu dù con trai khuyên lên phố sống.',
        answerLines: [
          'Ông Tám không tiếc mấy đồng bạc lẻ tiền đò mà vì thương những người còn cần đến bến đò:',
          '- Xóm bãi vẫn còn bà Tư bán lá dong già yếu, mấy đứa nhỏ nhà nghèo đi học trường huyện phải cắt đường tắt qua sông;',
          '- Nhất là chiều cuối năm, ông sợ có người đi làm ăn xa trở về muộn, lỡ chuyến xe, lại tìm về bến cũ.',
        ],
        scoringSteps: [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 0,5 điểm',
          'Trả lời được 01 trong 02 ý trên: 0,25 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ],
      },
      {
        number: 3,
        level: 'Thông hiểu',
        points: '1,0',
        prompt: 'Phân tích ý nghĩa của chi tiết cô gái trẻ tay ôm cành đào phai nhỏ xíu tìm về bến đò trong chiều ba mươi Tết.',
        answerLines: [
          '- Khắc họa hình ảnh người con xa quê vất vả, tất bật trở về đoàn tụ cùng gia đình trong khoảnh khắc giao mùa thiêng liêng.',
          '- Là nút thắt khẳng định giá trị của sự kiên nhẫn, tấm lòng nhân hậu và lựa chọn thầm lặng của ông Tám: sự chờ đợi của ông đã mang lại niềm hạnh phúc trọn vẹn cho người khác.',
          '- Góp phần làm nổi bật chủ đề văn bản: tôn vinh vẻ đẹp của lòng tốt bình dị và những giá trị nhân văn bền bỉ giữa nhịp sống hiện đại.',
        ],
        scoringSteps: [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 1,0 điểm',
          'Trả lời được ý 1 hoặc ý 2 rõ ràng: 0,5 điểm',
          'Trả lời được ý 3 hoặc diễn đạt sơ sài, chung chung: 0,25 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ],
      },
      {
        number: 4,
        level: 'Thông hiểu',
        points: '1,0',
        prompt: 'Nêu chủ đề của văn bản và nhận xét sự phù hợp của việc lựa chọn ngôi kể, điểm nhìn trong việc thể hiện chủ đề ấy.',
        answerLines: [
          '- Chủ đề của văn bản: Ca ngợi tấm lòng nhân hậu, sự tận tụy lặng thầm của người lao động bình dị; khẳng định giá trị bền vững của tình người trước sự đổi thay nhanh chóng của đời sống hiện đại.',
          '- Sự phù hợp của ngôi kể và điểm nhìn: Ngôi thứ ba kết hợp điểm nhìn gắn với tâm tư nhân vật ông Tám giúp câu chuyện vừa có độ khách quan, chân thực, vừa đi sâu soi chiếu thế giới nội tâm ấm áp, giàu đức hi sinh của nhân vật, từ đó làm nổi bật chủ đề tác phẩm một cách tự nhiên, sâu lắng.',
        ],
        scoringSteps: [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 1,0 điểm',
          'Nêu đúng chủ đề của văn bản: 0,5 điểm',
          'Nhận xét hợp lí về sự phù hợp của ngôi kể, điểm nhìn: 0,5 điểm',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ],
      },
      {
        number: 5,
        level: 'Vận dụng',
        points: '1,0',
        prompt:
          'Từ suy ngẫm của ông Tám ở cuối truyện: "có những điều tưởng chừng đã cũ kĩ giữa dòng chảy vội vã của thời đại, nhưng chừng nào còn có người cần đến, chừng ấy sự kiên nhẫn lặng thầm vẫn giữ nguyên giá trị của nó", anh/chị rút ra thông điệp gì có ý nghĩa nhất đối với bản thân? Vì sao?',
        answerLines: [
          '- Thí sinh nêu được thông điệp cụ thể, tích cực, gắn với câu nói (ví dụ: trân trọng những giá trị truyền thống và sự cống hiến thầm lặng; sống tử tế, kiên trì với công việc có ích cho cộng đồng dù không hào nhoáng; không vội lãng quên những điều bình dị xung quanh...).',
          '- Lí giải thuyết phục, chân thành, có chiều sâu nhận thức và liên hệ thực tế hợp lí.',
        ],
        scoringSteps: [
          'Trả lời được như Đáp án hoặc diễn đạt tương đương: 1,0 điểm',
          'Nêu được thông điệp rõ ràng, phù hợp: 0,25 điểm (có thể trả lời thành ý riêng hoặc lồng ghép trong các ý khác)',
          'Lí giải hợp lí, thuyết phục: 0,75 điểm (lí giải sơ sài: 0,25 - 0,5 điểm)',
          'Trả lời sai Đáp án hoặc không trả lời: 0,0 điểm',
        ],
      },
    ],
  },
  writing: {
    question1Lead: '',
    question1Prompt:
      'Viết đoạn văn nghị luận (khoảng 200 chữ) trình bày cảm nhận của anh/chị về vẻ đẹp nhân vật ông Tám trong văn bản đọc hiểu ở phần I.',
    question2Lead:
      'Trong nhịp sống hiện đại đầy tốc độ và biến động hôm nay, không ít người trẻ chạy theo những giá trị hào nhoáng, tức thời mà vô tình bỏ quên sự kiên trì và những cống hiến lặng thầm.',
    question2Prompt:
      'Từ góc nhìn của người trẻ, anh/chị hãy viết bài văn nghị luận (khoảng 600 chữ) bàn về giá trị của sự kiên nhẫn và lối sống cống hiến thầm lặng trong xã hội hiện đại.',
  },
  answers: {
    paragraph: {
      titleSummary:
        'Viết đoạn văn nghị luận (khoảng 200 chữ) trình bày cảm nhận về vẻ đẹp nhân vật ông Tám trong văn bản đọc hiểu.',
      issueIdentification: 'vẻ đẹp nhân vật ông Tám trong truyện ngắn "Bến đò chiều cuối năm".',
      presentationNote: 'có thể trình bày đoạn văn theo cách diễn dịch, quy nạp, phối hợp,…',
      evidenceNote: 'từ văn bản đã cho (kết hợp hiểu biết về đặc trưng thể loại truyện ngắn).',
      y1_1_chuDe:
        'Vẻ đẹp của người lao động bình dị giàu lòng nhân hậu, sống có trách nhiệm và trân trọng nghĩa tình giữa đời sống hiện đại.',
      y1_2_chiTiet:
        'Ông Tám bám trụ bến đò Bãi Dâu không vì mưu sinh mà vì thương bà Tư già yếu, đám trẻ nghèo đi học và người xa quê về muộn chiều ba mươi Tết; cử chỉ vội vàng chèo đò đón cô gái trẻ và đưa chiếc áo tơi choàng đỡ lạnh; nụ cười hiền hậu và niềm ấm áp khi làm được việc có ích.',
      y1_3_thongDiep:
        'Khẳng định giá trị vĩnh cửu của lòng tốt thầm lặng và tình người ấm áp; đánh thức sự trân trọng đối với những con người âm thầm giữ gìn nhịp cầu nghĩa tình trong cuộc sống.',
      y2_1_ngheThuat1:
        'Ngôi kể thứ ba với điểm nhìn gắn sát nhân vật ông Tám; cốt truyện giản dị, tình huống gặp gỡ cuối năm giàu sức gợi.',
      y2_2_ngheThuat2:
        'Ngôn ngữ mộc mạc, giàu chất tạo hình và cảm xúc; giọng điệu trầm lắng, ấm áp, thấm đượm chất trữ tình.',
      y2_3_tacDung:
        'Làm nổi bật vẻ đẹp tâm hồn mộc mạc mà cao quý của nhân vật ông Tám, tạo sức lay động nhẹ nhàng nhưng sâu sắc nơi người đọc.',
      rubricIssueDescM4:
        'Xác định đúng vấn đề nghị luận: vẻ đẹp nhân vật ông Tám (nội dung và nghệ thuật khắc họa nhân vật) trong văn bản đọc hiểu.',
    },
    essay: {
      titleSummary:
        'Viết bài văn nghị luận (khoảng 600 chữ) bàn về giá trị của sự kiên nhẫn và lối sống cống hiến thầm lặng của người trẻ trong xã hội hiện đại.',
      issueIdentification:
        'vấn đề xã hội: giá trị của sự kiên nhẫn và lối sống cống hiến thầm lặng của người trẻ trong xã hội hiện đại.',
      evidenceNote:
        'từ thực tiễn đời sống, từ văn bản đọc hiểu ("Bến đò chiều cuối năm") và các văn bản khác.',
      moBai:
        'Giới thiệu được vấn đề nghị luận: sự kiên nhẫn và lối sống cống hiến thầm lặng của người trẻ trong bối cảnh xã hội hiện đại nhiều biến động.',
      ketBai:
        'Khẳng định ý nghĩa bền vững của sự kiên nhẫn, cống hiến thầm lặng và gửi gắm thông điệp hành động tích cực tới thế hệ trẻ.',
      b21_y1_vanDe:
        'Giá trị của sự kiên nhẫn và lối sống cống hiến thầm lặng đối với sự trưởng thành của cá nhân và sự phát triển bền vững của cộng đồng.',
      b21_y2_phamVi:
        'Góc nhìn và trách nhiệm của thế hệ trẻ Việt Nam trong nhịp sống số hóa, đề cao tốc độ hiện nay.',
      b21_y3_thaoTac: 'Giải thích, phân tích, chứng minh, bình luận và bác bỏ.',
      b21_y4_boCuc:
        'Bố cục 3 phần rõ ràng với hệ thống luận điểm mạch lạc: Giải thích & thực trạng -> Phân tích giá trị, nguyên nhân & giải pháp -> Phản biện, mở rộng & bài học bản thân.',
      b221_y1_giaiThich:
        'Kiên nhẫn là khả năng bền bỉ, không nản lòng trước khó khăn hay sự chậm trễ của kết quả; cống hiến thầm lặng là tự nguyện đóng góp sức lực, trí tuệ cho cộng đồng mà không phô trương hay đòi hỏi đền đáp ngay lập tức.',
      b221_y2_bieuHien:
        'Nhiều người trẻ âm thầm miệt mài nghiên cứu khoa học, dạy học vùng cao, giữ gìn nghề truyền thống, tham gia tình nguyện cộng đồng; song song đó vẫn có bộ phận chạy theo thành tích ảo, thiếu kiên trì.',
      b221_y3_danChung:
        'Hình ảnh ông Tám lặng lẽ giữ bến đò trong văn bản đọc hiểu; các thầy cô giáo cắm bản vùng cao, các nhà khoa học trẻ miệt mài trong phòng thí nghiệm hoặc những tình nguyện viên môi trường bền bỉ.',
      b221_y4_nguyenNhanTacDong:
        'Áp lực từ mạng xã hội và văn hóa "thành công tức thì" khiến sự kiên nhẫn trở nên quý giá hơn bao giờ hết, tạo nền tảng vững chắc cho chiều sâu nhân cách và năng lực thật.',
      b221_y5_1: 'Giúp người trẻ rèn luyện bản lĩnh, tích lũy nội lực bền vững thay vì thành công bề nổi.',
      b221_y5_2: 'Góp phần lan tỏa những giá trị nhân văn chân thật, gắn kết cộng đồng bằng niềm tin.',
      b222_y1_matTichCuc:
        'Tạo ra những thành quả lâu dài, nuôi dưỡng tâm hồn bình an, được xã hội trân trọng thực chất và góp phần giải quyết những vấn đề gốc rễ của đời sống.',
      b222_y2_matHanChe:
        'Lối sống vội vàng, phô trương dễ dẫn đến kiệt sức, đánh mất giá trị bản thân; ngược lại, nếu cống hiến thiếu phương pháp hoặc khép kín cực đoan cũng dễ bị lãng quên hay giảm hiệu quả lan tỏa.',
      b222_y3_danChungPhanBien:
        'Ý kiến cho rằng thời đại công nghệ đòi hỏi phải biết tự quảng bá bản thân thay vì lặng lẽ; từ đó phân biệt rõ giữa việc lan tỏa giá trị tích cực với sự phô trương rỗng tuếch.',
      b222_y4_nguyenNhanTacDong:
        'Do sự chi phối của xu hướng tiêu dùng nhanh, tâm lí so sánh trên mạng xã hội và thiếu định hướng giá trị sống bền vững ở một bộ phận thanh niên.',
      b222_y5_giaiPhap:
        'Xác định mục tiêu dài hạn gắn với giá trị thật; rèn thói quen tập trung sâu và kiên trì mỗi ngày; kết hợp giữa làm việc thực chất với chia sẻ truyền cảm hứng đúng mực.',
      b222_y6_1: 'Kiên nhẫn không phải là thụ động chờ đợi mà là bền bỉ hành động có định hướng.',
      b222_y6_2: 'Giá trị của mỗi người trẻ được đo bằng chiều sâu đóng góp thực tế cho cuộc đời.',
      b23_y1_tamQuanTrong:
        'Đây là phẩm chất cốt lõi quyết định sức bền văn hóa và chất lượng nguồn nhân lực trẻ trong kỉ nguyên mới.',
      b23_y2_moiQuanHe:
        'Mối quan hệ hài hòa giữa sự kiên nhẫn bền bỉ bên trong với tinh thần năng động, sáng tạo, thích ứng nhanh của tuổi trẻ hiện đại.',
      b23_y3_phanBien:
        'Phê phán lối sống thực dụng, "làm màu", nóng vội đốt cháy giai đoạn; đồng thời không đồng nhất "thầm lặng" với sự thụ động, né tránh hội nhập.',
      b23_y4_tinhToanDien:
        'Lập luận cân bằng giữa lợi ích cá nhân và trách nhiệm cộng đồng, giữa truyền thống nhân văn và đòi hỏi của thời đại số.',
      b23_noiDung:
        'Khẳng định người trẻ hiện đại cần vừa có bản lĩnh hội nhập năng động, vừa giữ được sự kiên nhẫn và tấm lòng cống hiến chân thành.',
      b24_y1_ketNoiVanBan:
        'Kết nối hình tượng nhân vật ông Tám ("Bến đò chiều cuối năm") với anh thanh niên trong "Lặng lẽ Sa Pa" (Nguyễn Thành Long) hay thông điệp hiến dâng trong "Mùa xuân nho nhỏ" (Thanh Hải).',
      b24_y2_lienHeBanThan:
        'Bản thân học sinh THPT rèn tính kiên trì trong học tập, không nản lòng trước thất bại, bắt đầu cống hiến từ những việc tử tế nhỏ bé trong gia đình, nhà trường và cộng đồng.',
    },
  },
};
