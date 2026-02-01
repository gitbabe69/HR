var localizer1 = {
    data: [],
    init: function () {
        fetch(`${rootPath}locale`)
            .then(resp => resp.json())
            .then(data => {
                localizer1.data = data;
            });
    }
}

localizer1.init();

function localizer(key) {
    if (currentCulture == "np") {
        var data = Enumerable.from(localizer1.data).firstOrDefault(x => x.Name == key);
        if (data && data.Value) {
            return data.Value;
        }
    }
    return key;
}