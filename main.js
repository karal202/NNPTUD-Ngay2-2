// Hàm lấy dữ liệu và hiển thị (chỉ hiện các post chưa bị xóa mềm)
async function getData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();

        // Lọc các post chưa bị xóa mềm
        let activePosts = posts.filter(post => !post.isDeleted);

        let body = document.getElementById('table_body');
        body.innerHTML = '';

        for (const post of activePosts) {;

            body.innerHTML += `
                <tr style="${post.isDeleted ? 'text-decoration: line-through; color: #888;' : ''}">
                    <td>${post.id}</td>
                    <td>${post.title}</td>
                    <td>${post.views}</td>
                    <td>
                        <input type='submit' value='Delete' 
                               onclick='Delete("${post.id}")'>
                    </td>
                </tr>`;
        }
    } catch (error) {
        console.log(error);
    }
}

// Hàm lưu (tạo mới hoặc cập nhật)
async function Save() {
    let id = document.getElementById('txt_id').value.trim();
    let title = document.getElementById('txt_title').value.trim();
    let views = document.getElementById('txt_views').value.trim();

    // validate cơ bản
    if (!title || !views) {
        alert("Vui lòng nhập title và views");
        return;
    }

    // Chuẩn bị dữ liệu
    let data = {
        title: title,
        views: Number(views),   // ép kiểu số cho views
        isDeleted: false        // luôn mặc định false khi tạo/sửa
    };

    try {
        if (id) {

            let check = await fetch(`http://localhost:3000/posts/${id}`);
            if (!check.ok) {
                alert("Không tìm thấy bài viết để sửa");
                return;
            }

            let res = await fetch(`http://localhost:3000/posts/${id}`, {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                console.log("Cập nhật thành công");
                getData(); // refresh bảng
            }
        } else {
            // ── CREATE NEW ──────────────────────────
            // KHÔNG gửi id → json-server sẽ tự sinh
            let res = await fetch('http://localhost:3000/posts', {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                console.log("Tạo mới thành công");
                getData(); // refresh bảng
                // Xóa form sau khi tạo thành công (tùy chọn)
                document.getElementById('txt_id').value = '';
                document.getElementById('txt_title').value = '';
                document.getElementById('txt_views').value = '';
            }
        }
    } catch (err) {
        console.error(err);
        alert("Có lỗi xảy ra");
    }
}

// Xóa mềm
async function Delete(id) {
    if (!confirm("Bạn có chắc muốn xóa bài viết này?")) return;

    try {
        let res = await fetch(`http://localhost:3000/posts/${id}`, {
            method: 'PATCH',   // chỉ cập nhật một phần
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                isDeleted: true
            })
        });

        if (res.ok) {
            console.log("Xóa mềm thành công");
            getData(); // refresh bảng
        } else {
            alert("Không thể xóa");
        }
    } catch (err) {
        console.error(err);
        alert("Lỗi khi xóa");
    }
}

// Khởi động
getData();