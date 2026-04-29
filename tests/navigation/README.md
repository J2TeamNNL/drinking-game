# Navigation Test Cases

Muc tieu: dam bao luong dieu huong giua `Home -> Mode -> Deck Detail -> Game` dung voi ky vong.

## Case 1: Back tu Deck Detail ve dung danh sach deck trong mode

1. Vao `Home`.
2. Chon mot mode co nhieu hon 1 deck (vi du: `Thật hay Thách`).
3. Chon 1 deck de vao man hinh chi tiet.
4. Bam `Quay lai`.

Ky vong:
- Quay ve man hinh danh sach deck cua chinh mode vua chon (khong quay ra danh sach mode tong).

## Case 2: Back tu Deck Detail khi vao truc tiep tu mode 1 deck

1. Vao `Home`.
2. Chon mot mode chi co 1 deck (neu co).
3. App mo thang `Deck Detail`.
4. Bam `Quay lai`.

Ky vong:
- Quay ve `Home` voi mode do duoc mo san (khong mat ngu canh mode).

## Case 3: Ket thuc game -> Doi mode khac

1. Vao game tu bat ky deck.
2. Choi den het bo bai.
3. Trong modal ket thuc, bam `Đổi mode khác`.

Ky vong:
- Quay ve danh sach mode o `Home`.

## Case 4: Ket thuc game -> Doi bo khac

1. Vao game tu mot deck thuoc mode co nhieu deck.
2. Choi den het bo bai.
3. Bam `Đổi bộ khác`.
4. Bam `Quay lai` trong chi tiet.

Ky vong:
- Quay ve danh sach deck cua mode ban dau.
