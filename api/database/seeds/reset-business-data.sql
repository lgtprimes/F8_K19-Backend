BEGIN;

TRUNCATE TABLE jobs, category, company RESTART IDENTITY CASCADE;

INSERT INTO category (id, parent_id, name) VALUES
  (1, NULL, 'Công nghệ thông tin'),
  (2, NULL, 'Marketing & Truyền thông'),
  (3, NULL, 'Kinh doanh & Bán hàng'),
  (4, NULL, 'Tài chính & Kế toán'),
  (5, NULL, 'Thiết kế & Sáng tạo'),
  (6, 1, 'Lập trình Backend'),
  (7, 1, 'Lập trình Frontend'),
  (8, 1, 'Phát triển ứng dụng di động'),
  (9, 1, 'QA / Tester'),
  (10, 1, 'DevOps & Điện toán đám mây'),
  (11, 2, 'Digital Marketing'),
  (12, 2, 'Sáng tạo nội dung'),
  (13, 3, 'Kinh doanh B2B'),
  (14, 3, 'Phát triển kinh doanh'),
  (15, 4, 'Kế toán tổng hợp'),
  (16, 4, 'Phân tích tài chính'),
  (17, 5, 'Thiết kế UI/UX');

INSERT INTO company (
  id, user_id, tax_code, name, name_eng, description, email, phone, website, rate
) VALUES
  (1, NULL, 'SAMPLE-TAX-001', 'Công ty TNHH Phần mềm FPT', 'FPT Software', 'Doanh nghiệp công nghệ Việt Nam cung cấp dịch vụ phần mềm và chuyển đổi số cho khách hàng toàn cầu.', 'tuyendung.fpt@example.vn', NULL, 'https://fptsoftware.com', 4.60),
  (2, NULL, 'SAMPLE-TAX-002', 'Công ty Cổ phần VNG', 'VNG Corporation', 'Tập đoàn công nghệ Việt Nam hoạt động trong lĩnh vực nền tảng số, trò chơi trực tuyến và dịch vụ đám mây.', 'tuyendung.vng@example.vn', NULL, 'https://vng.com.vn', 4.40),
  (3, NULL, 'SAMPLE-TAX-003', 'Công ty TNHH CMC Global', 'CMC Global', 'Đơn vị cung cấp dịch vụ công nghệ thông tin, phần mềm và giải pháp chuyển đổi số.', 'tuyendung.cmc@example.vn', NULL, 'https://cmcglobal.com.vn', 4.30),
  (4, NULL, 'SAMPLE-TAX-004', 'Công ty TNHH Giải pháp Phần mềm Tường Minh', 'TMA Solutions', 'Doanh nghiệp phát triển phần mềm và cung cấp dịch vụ kỹ thuật cho nhiều ngành công nghiệp.', 'tuyendung.tma@example.vn', NULL, 'https://www.tmasolutions.com', 4.20),
  (5, NULL, 'SAMPLE-TAX-005', 'Công ty Cổ phần Dịch vụ Di động Trực tuyến', 'MoMo', 'Nền tảng thanh toán và dịch vụ tài chính số phục vụ người dùng tại Việt Nam.', 'tuyendung.momo@example.vn', NULL, 'https://momo.vn', 4.50),
  (6, NULL, 'SAMPLE-TAX-006', 'Tập đoàn Công nghiệp - Viễn thông Quân đội', 'Viettel Group', 'Tập đoàn viễn thông và công nghệ với các sản phẩm số, hạ tầng mạng và dịch vụ doanh nghiệp.', 'tuyendung.viettel@example.vn', NULL, 'https://viettel.com.vn', 4.40),
  (7, NULL, 'SAMPLE-TAX-007', 'Công ty Cổ phần Công nghệ Công nghiệp Bưu chính Viễn thông', 'VNPT Technology', 'Doanh nghiệp công nghệ phát triển thiết bị viễn thông, nền tảng số và giải pháp IoT.', 'tuyendung.vnpttech@example.vn', NULL, 'https://vnpt-technology.vn', 4.10),
  (8, NULL, 'SAMPLE-TAX-008', 'Công ty TNHH NashTech Việt Nam', 'NashTech Vietnam', 'Đơn vị phát triển phần mềm và tư vấn công nghệ với đội ngũ kỹ sư tại Việt Nam.', 'tuyendung.nashtech@example.vn', NULL, 'https://www.nashtechglobal.com', 4.30),
  (9, NULL, 'SAMPLE-TAX-009', 'Công ty TNHH KMS Technology Việt Nam', 'KMS Technology', 'Công ty công nghệ chuyên phát triển sản phẩm phần mềm và cung cấp dịch vụ kỹ thuật.', 'tuyendung.kms@example.vn', NULL, 'https://kms-technology.com', 4.20),
  (10, NULL, 'SAMPLE-TAX-010', 'Công ty Cổ phần VinAI', 'VinAI', 'Doanh nghiệp nghiên cứu và phát triển trí tuệ nhân tạo, thị giác máy tính và học máy.', 'tuyendung.vinai@example.vn', NULL, 'https://vinai.io', 4.50),
  (11, NULL, 'SAMPLE-TAX-011', 'Công ty Cổ phần Zion', 'ZaloPay', 'Đơn vị phát triển ví điện tử và các giải pháp thanh toán số tại Việt Nam.', 'tuyendung.zion@example.vn', NULL, 'https://zalopay.vn', 4.20),
  (12, NULL, 'SAMPLE-TAX-012', 'Công ty Cổ phần Tiki', 'Tiki', 'Nền tảng thương mại điện tử phục vụ khách hàng và nhà bán hàng tại Việt Nam.', 'tuyendung.tiki@example.vn', NULL, 'https://tiki.vn', 4.00),
  (13, NULL, 'SAMPLE-TAX-013', 'Ngân hàng Thương mại Cổ phần Kỹ thương Việt Nam', 'Techcombank', 'Ngân hàng thương mại phát triển các dịch vụ tài chính, ngân hàng số và phân tích dữ liệu.', 'tuyendung.techcombank@example.vn', NULL, 'https://techcombank.com', 4.30),
  (14, NULL, 'SAMPLE-TAX-014', 'Công ty TNHH Shopee Việt Nam', 'Shopee Vietnam', 'Nền tảng thương mại điện tử hoạt động tại Việt Nam và khu vực Đông Nam Á.', 'tuyendung.shopee@example.vn', NULL, 'https://careers.shopee.vn', 4.10),
  (15, NULL, 'SAMPLE-TAX-015', 'Công ty TNHH Grab', 'Grab Vietnam', 'Nền tảng công nghệ cung cấp dịch vụ di chuyển, giao nhận và thanh toán điện tử.', 'tuyendung.grab@example.vn', NULL, 'https://www.grab.com/vn', 4.20);

UPDATE company
SET email = replace(email, '@example.vn', '@example.com')
WHERE email LIKE '%@example.vn';

INSERT INTO jobs (
  id, category_id, company_id, title, description, requirement, benefit,
  experience, due_date, quantity, min_salary, max_salary, qualification,
  work_type, working_time, active
) VALUES
  (1, 6, 1, 'Kỹ sư Backend (Java / Spring Boot)', 'Phát triển các dịch vụ backend có khả năng mở rộng cho sản phẩm doanh nghiệp.', 'Có kiến thức Java, Spring Boot, REST API và cơ sở dữ liệu quan hệ.', 'Thưởng dự án, ngân sách học tập và bảo hiểm sức khỏe.', 3, '2027-02-28', 3, 30000000, 45000000, 'Đại học ngành Công nghệ thông tin hoặc tương đương', 'Hybrid', 'Thứ 2 - Thứ 6, 8:30 - 17:30', true),
  (2, 7, 2, 'Frontend Developer (React)', 'Xây dựng giao diện web nhanh, dễ tiếp cận và thân thiện trên nhiều thiết bị.', 'Thành thạo JavaScript, React, HTML, CSS và Git.', 'Môi trường sản phẩm, thưởng theo hiệu quả và ngày nghỉ linh hoạt.', 2, '2027-02-20', 2, 25000000, 40000000, 'Cao đẳng hoặc đại học ngành phù hợp', 'Hybrid', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (3, 8, 3, 'Lập trình viên ứng dụng di động', 'Tham gia phát triển và tối ưu ứng dụng di động cho khách hàng trong và ngoài nước.', 'Có kinh nghiệm Flutter hoặc React Native, hiểu quy trình phát hành ứng dụng.', 'Đào tạo chuyên môn, thưởng dự án và khám sức khỏe định kỳ.', 2, '2027-02-25', 2, 25000000, 40000000, 'Đại học ngành Công nghệ thông tin', 'Full-time', 'Thứ 2 - Thứ 6, 8:00 - 17:00', true),
  (4, 9, 4, 'QA Engineer / Manual Tester', 'Lập kế hoạch kiểm thử, ghi nhận lỗi và phối hợp với nhóm phát triển để đảm bảo chất lượng sản phẩm.', 'Nắm vững kỹ thuật kiểm thử, viết test case và sử dụng công cụ quản lý lỗi.', 'Được đào tạo chứng chỉ và có lộ trình phát triển nghề nghiệp.', 1, '2027-02-18', 2, 18000000, 30000000, 'Cao đẳng hoặc đại học ngành Công nghệ thông tin', 'Full-time', 'Thứ 2 - Thứ 6, 8:30 - 17:30', true),
  (5, 10, 6, 'Kỹ sư DevOps / Cloud', 'Vận hành hạ tầng cloud, xây dựng CI/CD và nâng cao độ ổn định của hệ thống.', 'Có kinh nghiệm Linux, Docker, Kubernetes và một nền tảng cloud phổ biến.', 'Phụ cấp chứng chỉ, thưởng hiệu quả và chế độ chăm sóc sức khỏe.', 4, '2027-03-05', 2, 35000000, 55000000, 'Đại học ngành Công nghệ thông tin hoặc Điện tử viễn thông', 'Hybrid', 'Thứ 2 - Thứ 6, 8:00 - 17:00', true),
  (6, 11, 5, 'Chuyên viên Digital Marketing', 'Lập kế hoạch và tối ưu chiến dịch quảng cáo số nhằm tăng trưởng người dùng và chuyển đổi.', 'Có kinh nghiệm quảng cáo đa kênh, phân tích dữ liệu và tối ưu ngân sách.', 'Thưởng theo KPI, bảo hiểm mở rộng và ưu đãi dịch vụ.', 2, '2027-02-22', 2, 18000000, 28000000, 'Đại học ngành Marketing, Truyền thông hoặc tương đương', 'Hybrid', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (7, 12, 11, 'Content Creator - Fintech', 'Sản xuất nội dung hữu ích về thanh toán số cho các kênh mạng xã hội và nền tảng số.', 'Viết tốt tiếng Việt, có tư duy kể chuyện và biết theo dõi hiệu quả nội dung.', 'Được tham gia các chiến dịch lớn và phát triển kỹ năng đa nền tảng.', 1, '2027-02-16', 1, 15000000, 24000000, 'Cao đẳng hoặc đại học ngành Truyền thông, Báo chí', 'Full-time', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (8, 13, 7, 'Chuyên viên kinh doanh giải pháp B2B', 'Tư vấn giải pháp công nghệ cho khách hàng doanh nghiệp và phát triển quan hệ đối tác dài hạn.', 'Có kỹ năng đàm phán, thuyết trình và quản lý pipeline bán hàng.', 'Lương cơ bản cạnh tranh, hoa hồng và phụ cấp công tác.', 3, '2027-03-01', 3, 20000000, 35000000, 'Đại học ngành Kinh tế, Quản trị hoặc Công nghệ thông tin', 'Full-time', 'Thứ 2 - Thứ 6, 8:00 - 17:00', true),
  (9, 14, 15, 'Business Development Executive', 'Tìm kiếm cơ hội hợp tác mới và phát triển thị trường cho các dịch vụ nền tảng số.', 'Có tư duy phân tích thị trường, giao tiếp tiếng Anh tốt và chủ động trong công việc.', 'Thưởng mục tiêu, bảo hiểm sức khỏe và cơ hội làm việc đa quốc gia.', 2, '2027-02-26', 2, 25000000, 42000000, 'Đại học ngành Kinh doanh hoặc Marketing', 'Hybrid', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (10, 15, 13, 'Kế toán tổng hợp', 'Thực hiện đối chiếu sổ sách, lập báo cáo định kỳ và hỗ trợ công tác quyết toán.', 'Nắm vững chuẩn mực kế toán Việt Nam, Excel và phần mềm kế toán.', 'Thưởng tháng 13, bảo hiểm đầy đủ và hỗ trợ đào tạo nghiệp vụ.', 3, '2027-02-19', 1, 18000000, 28000000, 'Đại học ngành Kế toán hoặc Kiểm toán', 'Full-time', 'Thứ 2 - Thứ 6, 8:00 - 17:00', true),
  (11, 16, 13, 'Chuyên viên phân tích tài chính', 'Phân tích hiệu quả kinh doanh, xây dựng mô hình tài chính và hỗ trợ lập kế hoạch ngân sách.', 'Thành thạo Excel, có tư duy định lượng và khả năng trình bày dữ liệu.', 'Môi trường chuyên nghiệp, lộ trình nghề nghiệp rõ ràng và thưởng hiệu quả.', 2, '2027-02-24', 2, 25000000, 40000000, 'Đại học ngành Tài chính, Ngân hàng hoặc Kinh tế', 'Hybrid', 'Thứ 2 - Thứ 6, 8:30 - 17:30', true),
  (12, 17, 10, 'UI/UX Designer', 'Thiết kế trải nghiệm người dùng cho các sản phẩm ứng dụng trí tuệ nhân tạo.', 'Sử dụng tốt Figma, có portfolio và hiểu quy trình nghiên cứu người dùng.', 'Được làm việc cùng đội ngũ nghiên cứu và tham gia sản phẩm công nghệ mới.', 2, '2027-03-03', 1, 22000000, 38000000, 'Đại học ngành Thiết kế, Mỹ thuật hoặc tương đương', 'Hybrid', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (13, 6, 8, 'Senior Backend Developer (.NET)', 'Thiết kế API và dịch vụ backend cho các hệ thống phục vụ khách hàng quốc tế.', 'Có kinh nghiệm .NET, SQL, kiến trúc microservices và viết kiểm thử.', 'Làm việc với đội ngũ quốc tế, ngân sách đào tạo và bảo hiểm mở rộng.', 5, '2027-03-07', 2, 35000000, 55000000, 'Đại học ngành Công nghệ thông tin', 'Remote', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (14, 7, 9, 'Frontend Engineer (TypeScript)', 'Phát triển giao diện sản phẩm SaaS, cải thiện hiệu năng và khả năng truy cập.', 'Thành thạo TypeScript, React và có kinh nghiệm làm việc với REST API.', 'Môi trường sản phẩm, hỗ trợ thiết bị làm việc và đào tạo chuyên môn.', 3, '2027-02-27', 2, 28000000, 43000000, 'Đại học ngành Công nghệ thông tin hoặc tương đương', 'Hybrid', 'Thứ 2 - Thứ 6, 8:30 - 17:30', true),
  (15, 9, 12, 'Software QA Tester', 'Kiểm thử chức năng cho nền tảng thương mại điện tử trên web và thiết bị di động.', 'Có khả năng phân tích yêu cầu, viết test case và phối hợp đa nhóm.', 'Thưởng theo kết quả, phụ cấp ăn trưa và bảo hiểm sức khỏe.', 1, '2027-02-21', 3, 16000000, 27000000, 'Cao đẳng hoặc đại học ngành Công nghệ thông tin', 'Full-time', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (16, 12, 1, 'Content Marketing Executive', 'Lên kế hoạch nội dung tiếng Việt cho chiến dịch thương hiệu và kênh truyền thông số.', 'Có kỹ năng viết, biên tập và phối hợp với thiết kế; ưu tiên biết tiếng Anh.', 'Đào tạo kỹ năng, thưởng chiến dịch và cơ hội làm việc với khách hàng quốc tế.', 1, '2027-02-17', 2, 16000000, 25000000, 'Đại học ngành Truyền thông, Marketing hoặc Báo chí', 'Full-time', 'Thứ 2 - Thứ 6, 8:30 - 17:30', true),
  (17, 8, 14, 'Mobile App Developer', 'Phát triển tính năng ứng dụng mua sắm và cải thiện trải nghiệm thanh toán trên di động.', 'Có kinh nghiệm Kotlin, Swift hoặc Flutter và hiểu quy trình phát hành ứng dụng.', 'Làm việc trong nhóm sản phẩm quy mô lớn, thưởng theo hiệu quả.', 3, '2027-03-02', 3, 28000000, 45000000, 'Đại học ngành Công nghệ thông tin', 'Hybrid', 'Thứ 2 - Thứ 6, 9:00 - 18:00', true),
  (18, 11, 3, 'Performance Marketing Specialist', 'Quản lý chiến dịch tìm kiếm và mạng xã hội, theo dõi dữ liệu và tối ưu chi phí chuyển đổi.', 'Có kinh nghiệm Google Ads, Meta Ads và phân tích hiệu quả chiến dịch.', 'Thưởng theo KPI, đào tạo chứng chỉ và môi trường làm việc linh hoạt.', 2, '2027-02-23', 1, 17000000, 27000000, 'Đại học ngành Marketing, Truyền thông hoặc Kinh tế', 'Part-time', 'Linh hoạt theo lịch thống nhất', true);

SELECT setval(pg_get_serial_sequence('category', 'id'), (SELECT MAX(id) FROM category), true);
SELECT setval(pg_get_serial_sequence('company', 'id'), (SELECT MAX(id) FROM company), true);
SELECT setval(pg_get_serial_sequence('jobs', 'id'), (SELECT MAX(id) FROM jobs), true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'FK_jobs_category'
      AND conrelid = 'jobs'::regclass
  ) THEN
    ALTER TABLE jobs
      ADD CONSTRAINT "FK_jobs_category"
      FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'FK_jobs_company'
      AND conrelid = 'jobs'::regclass
  ) THEN
    ALTER TABLE jobs
      ADD CONSTRAINT "FK_jobs_company"
      FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE RESTRICT;
  END IF;
END $$;

COMMIT;
