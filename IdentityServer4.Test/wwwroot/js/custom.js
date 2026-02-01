$(".product-link").on("mouseenter", function () {
    $(this).closest("div").addClass("product-hover");
}).on("mouseout", function () {
    $(this).closest("div").removeClass("product-hover");
});