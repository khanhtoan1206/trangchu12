// script.js (Phiên bản Hoàn thiện - Đã cập nhật giao diện và tính năng)

$(document).ready(function () {

    const isAdminView = $('#add-tour-btn').length > 0;
    // ⚠️ THAY API NÀY BẰNG MOCKAPI CỦA BẠN
    const API_URL = "https://6921c4d2512fb4140be148ea.mockapi.io/api/khanhtoan/tour";

    let tours = [];
    let favorites = isAdminView ? [] : (JSON.parse(localStorage.getItem('favoriteTours')) || []);

    function formatVND(price) {
        if (typeof price !== 'number' || isNaN(price)) return '0 VNĐ';
        return price.toLocaleString('vi-VN') + ' VNĐ';
    }

    if (!isAdminView) {
        function updateLocalStorage() {
            localStorage.setItem('favoriteTours', JSON.stringify(favorites));
            renderFavorites();
            updateFavCount();
        }

        function updateFavCount() {
            $('#fav-count').text(favorites.length);
        }
    }

    async function fetchTours() {
        try {
            const response = await fetch(API_URL);
            tours = await response.json();

            tours = tours.map(t => ({
                ...t,
                id: parseInt(t.id),
                price: parseFloat(t.price)
            }));

            applyFilters();
            populateDestinationFilter();

        } catch (error) {
            console.error("Lỗi API:", error);
            $('#tour-list').html(`
                <div class="col-12 text-center text-danger">
                    Không thể kết nối API.
                </div>
            `);
        }
    }

    async function saveTour(tourData, isEdit) {
        if (!isAdminView) return;

        let url = API_URL;
        let method = "POST";

        if (isEdit) {
            url = `${API_URL}/${tourData.id}`;
            method = "PUT";
        }

        try {
            const res = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tourData)
            });

            if (!res.ok) throw new Error("Lỗi lưu dữ liệu");

            await fetchTours();
            showToast("Thành công", isEdit ? "Cập nhật tour thành công!" : "Thêm tour mới thành công!");
            $('#tourModal').modal('hide');
        }
        catch (err) {
            console.error(err);
            showToast("Lỗi", "Không thể lưu tour!", "error");
        }
    }

    async function deleteTour(id) {
        if (!isAdminView) return;

        if (!confirm("Bạn chắc chắn muốn xóa?")) return;

        try {
            const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Lỗi xóa");

            if (!isAdminView) favorites = favorites.filter(f => f.id !== id);

            await fetchTours();
            showToast("Đã xóa", "Xóa tour thành công!", "error");

        } catch (err) {
            showToast("Lỗi", "Không thể xóa tour!", "error");
        }
    }

    // ===================== RENDER TOUR (ĐÃ CẬP NHẬT ICON ĐỊA ĐIỂM) =====================

    function renderTours(list) {
        const box = $('#tour-list');
        box.empty();

        if (list.length === 0) {
            box.html(`<div class="col-12 text-center text-muted">Không có tour nào.</div>`);
            return;
        }

        // Đảm bảo box có class hiển thị card
        if (!isAdminView) {
            box.addClass('row row-cols-1 row-cols-md-4 g-4');
        } else {
             // Admin view có thể chưa có class này nếu dùng giao diện bảng
             box.addClass('row row-cols-1 row-cols-md-4 g-4'); 
        }

        list.forEach(tour => {

            const isFav = favorites.some(f => f.id === tour.id);
            const favClass = isFav ? "active" : "";

            let imageSrc = tour.image;
            if (!imageSrc || imageSrc.trim() === "") {
                imageSrc = `https://picsum.photos/400/200?random=${tour.id}`;
            }
            
            // ADMIN CONTROLS (Có Sửa/Xóa nếu là Admin)
            const adminControls = isAdminView ? `
                <div class="mt-3 d-flex justify-content-between">
                    <button class="btn btn-info text-white btn-sm edit-tour-btn" data-id="${tour.id}">Sửa</button>
                    <button class="btn btn-danger btn-sm delete-tour-btn" data-id="${tour.id}">Xóa</button>
                </div>
            ` : '';
            
            // PUBLIC BUTTONS (Có Xem chi tiết/Đặt ngay nếu không phải Admin)
            const publicButtons = isAdminView ? '' : `
                <div class="mt-3 d-flex justify-content-between">
                    <a href="#" class="btn btn-sm btn-outline-primary button-effect detail-btn" data-id="${tour.id}">
                        <i class="fas fa-info-circle"></i> Xem chi tiết
                    </a>
                    <a href="#" class="btn btn-sm btn-success button-effect order-btn" data-id="${tour.id}">
                        <i class="fas fa-shopping-cart"></i> Đặt ngay
                    </a>
                </div>
            `;
            
            // FAVORITE BUTTON (Chỉ Public)
            const favButton = isAdminView ? '' : `
                 <button class="favorite-btn btn btn-sm ${favClass}" data-id="${tour.id}">
                    <i class="fas fa-heart"></i>
                </button>
            `;
            
            box.append(`
                <div class="col tour-card-item" data-id="${tour.id}">
                    <div class="card h-100 tour-card">
                        <img src="${imageSrc}" class="card-img-top" onerror="this.src='https://placehold.co/400x200?text=No+Image'">

                        ${favButton}

                        <div class="card-body">
                            <h5 class="card-title product-title">${tour.title}</h5>
                            
                            <p class="text-muted product-destination">
                                <i class="fas fa-map-marker-alt text-info"></i> ${tour.destination}
                            </p>
                            
                            <p class="product-price"><i class="fas fa-money-bill-wave text-success"></i> <strong>${formatVND(tour.price)}</strong></p>
                            <p class="product-duration"><i class="fas fa-clock text-info"></i> ${tour.duration} ngày</p>
                            <p class="small text-truncate">${tour.description}</p>
                            
                            ${adminControls}
                            ${publicButtons}
                        </div>
                    </div>
                </div>
            `);
        });
    }
    
    // ... (Giữ nguyên các hàm còn lại) ...
    if (!isAdminView) {
        function renderFavorites() {
            const list = $('#favorite-list');
            list.empty();
            if (favorites.length === 0) {
                list.html(`<li class="list-group-item text-center text-muted">Chưa có tour yêu thích</li>`);
                return;
            }

            favorites.forEach(f => {
                const t = tours.find(x => x.id === f.id);
                if (!t) return;

                list.append(`
                    <li class="list-group-item">
                        <div>
                            <strong>${t.title}</strong> - ${t.destination}<br>
                            Giá: ${formatVND(t.price)}
                            <textarea class="form-control form-control-sm mt-2 favorite-note" data-id="${t.id}"
                            >${f.note || ""}</textarea>
                        </div>
                        <button class="btn btn-danger btn-sm mt-2 remove-favorite-btn" data-id="${t.id}">
                            Xóa
                        </button>
                    </li>
                `);
            });
        }
    }
    
    function populateDestinationFilter() {
        const ds = [...new Set(tours.map(t => t.destination))];
        const select = $('#destination-filter');
        select.find("option:not(:first)").remove();

        ds.forEach(d => {
            select.append(`<option value="${d}">${d}</option>`);
        });
    }

    function applyFilters() {
        let list = [...tours];

        const name = $('#tour-name-search').val().toLowerCase();
        const duration = parseInt($('#duration-search').val());
        const dest = $('#destination-filter').val();
        const sort = $('#price-filter').val();

        list = list.filter(t =>
            t.title.toLowerCase().includes(name) &&
            (!duration || t.duration === duration) &&
            (!dest || t.destination === dest)
        );

        if (sort === "asc") list.sort((a, b) => a.price - b.price);
        if (sort === "desc") list.sort((a, b) => b.price - a.price);

        renderTours(list);
    }
    
    // ===================== HÀM RESET BỘ LỌC =====================
    function resetFilters() {
        $('#tour-name-search').val('');
        $('#duration-search').val('');
        $('#destination-filter').val('');
        $('#price-filter').val('');
        applyFilters();
    }
    // ===================================================================

    if (isAdminView) {
        // ... (Giữ nguyên event handlers cho Admin) ...
        $('#tour-form').submit(function (e) {
            e.preventDefault();

            const id = $('#tour-id').val();
            const isEdit = !!id;

            const imageUrl = $('#tour-image').val() || `https://picsum.photos/400/200?random=${Math.floor(Math.random() * 1000)}`;

            const data = {
                title: $('#tour-title').val(),
                image: imageUrl,
                destination: $('#tour-destination').val(),
                price: parseFloat($('#tour-price').val()) || 0,
                duration: parseInt($('#tour-duration').val()) || 1,
                description: $('#tour-description').val() || "Chưa có mô tả chi tiết cho tour này.",
                createdAt: isEdit ? tours.find(t => t.id == id)?.createdAt : new Date().toISOString()
            };

            if (isEdit) data.id = parseInt(id);

            saveTour(data, isEdit);
        });

        $('#tour-list').on("click", ".edit-tour-btn", function () {
            const id = $(this).data("id");
            const t = tours.find(t => t.id === id);

            $('#tour-id').val(t.id);
            $('#tour-title').val(t.title);
            $('#tour-image').val(t.image);
            $('#tour-destination').val(t.destination);
            $('#tour-price').val(t.price);
            $('#tour-duration').val(t.duration);
            $('#tour-description').val(t.description);

            $('#tourModalLabel').text("Sửa Tour");
            $('#tourModal').modal('show');
        });

        $('#tour-list').on("click", ".delete-tour-btn", function () {
            deleteTour($(this).data("id"));
        });

        $('#tourModal').on("hidden.bs.modal", function () {
            $('#tour-form')[0].reset();
            $('#tour-id').val("");
            $('#tourModalLabel').text("Thêm Tour");
        });
    }

    if (!isAdminView) {

        $('#tour-list').on("click", ".favorite-btn", function (e) {
            e.stopPropagation();
            const id = $(this).data("id");

            const isFav = favorites.some(f => f.id === id);

            if (isFav) {
                favorites = favorites.filter(f => f.id !== id);
                $(this).removeClass("active");
            } else {
                favorites.push({ id, note: "" });
                $(this).addClass("active");
            }

            updateLocalStorage();
        });

        $('#favorite-list').on("click", ".remove-favorite-btn", function () {
            const id = $(this).data("id");
            favorites = favorites.filter(f => f.id !== id);
            updateLocalStorage();
            renderTours(tours);
        });

        $('#favorite-list').on("change", ".favorite-note", function () {
            const id = $(this).data("id");
            const note = $(this).val();

            const idx = favorites.findIndex(f => f.id === id);
            if (idx !== -1) {
                favorites[idx].note = note;
                updateLocalStorage();
            }
        });

        updateFavCount();
    }
    
    // ===================== KHỞI TẠO (INIT) =====================
    $('#apply-filter-btn').click(applyFilters);
    $('#reset-filter-btn').click(resetFilters);
    fetchTours();
});


function showToast(title, message, type = "success") {

    $('#toast-title').text(title);
    $('#toast-body').text(message);

    const header = $('#liveToast .toast-header');
    header.removeClass('bg-success bg-danger bg-info');

    if (type === "success") header.addClass('bg-success');
    if (type === "error") header.addClass('bg-danger');
    if (type === "info") header.addClass('bg-info');

    const toastEl = document.getElementById("liveToast");
    const toast = new bootstrap.Toast(toastEl);

    toast.show();
}