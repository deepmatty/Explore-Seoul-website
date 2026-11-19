var script = document.createElement("script");
script.type = "text/javascript";
script.src =
  "https://dapi.kakao.com/v2/maps/sdk.js?appkey=" +
  CONFIG.KAKAO_API_KEY +
  "&autoload=false";
script.onload = function () {
  kakao.maps.load(function () {
    var container = document.getElementById("mapContainer");
    var options = {
      center: new kakao.maps.LatLng(33.450701, 126.570667),
      level: 3,
    };

    var map = new kakao.maps.Map(container, options);
    var markerPosition = new kakao.maps.LatLng(33.450701, 126.570667);
    var marker = new kakao.maps.Marker({
      position: markerPosition,
    });
    marker.setMap(map);
  });
};
document.head.appendChild(script);
