// PlayWire functions for (300x600) wrappers and (300x250) billboard ad 

// global ramp object
var ramp;
// initialization flag
var inited = false;
// current path
var curPath = "/";
// large screen
var isLargeScreen = false;
// billboard enabled
var billboardEnabled = false;
// ad blocker on
var adBlockerEnabled = false;

// array of units (skyscraper ads and bottom rail)
var units = [
	{selectorId:"sky1",type:"sky_atf"},
	{selectorId:"sky2",type:"sky_btf"}, 
	{type:"trendi_video"}
];

// billboard unit (med rect ad)
var bbUnit = [{selectorId:"bb1",type:"med_rect_atf"}];

// load wrappers and other units when requested after game has loaded
function loadPWWrappers() {
	// check for window height and add bottom rail
	var winheight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
	if (winheight >= 920) {
		isLargeScreen = true;
	}
	// create ramp object
	window.ramp = window.ramp || {};
      window.ramp.que = window.ramp.que || [];
        // Passive Mode true enables API implementation.
      window.ramp.passiveMode = true;
	window.ramp.onReady = function() {
		console.log('Ads API is initialized')
		initUnits()
	}
	if (isLargeScreen) {
		ramp.forcePath = "large-screen";
		curPath = "large-screen";
	}
	// attach ramp CDN script to head
	var pws = document.createElement("script");
	pws.setAttribute("id","ramp");
	pws.setAttribute("type","text/javascript");
	pws.setAttribute("src","//cdn.intergient.com/1024510/73298/ramp.js");
	document.getElementsByTagName('head')[0].appendChild(pws);

}

// initialize units after ramp initialized
function initUnits() {
	// set inited flag
	inited = true;
	
	// init small video player
	// var boltScript = document.createElement("script");
	// boltScript.dataset.config = "//config.playwire.com/1024510/playlists/v2/5207/zeus.json";
	// boltScript.dataset.id = "smallPwPlayer";
	// boltScript.dataset.width = "100%";
	// boltScript.dataset.height = "100%";
	// boltScript.src = "//cdn.playwire.com/bolt/js/zeus/embed.js";
	// document.getElementById("video-player").appendChild(boltScript);
	// check for window height and add bottom rail
	
	var winheight = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
	// make copy of wrapper units
	var myUnits = units.concat();
	// if large screen, then add bottom rail
	if (isLargeScreen) {
		myUnits.push({type:"bottom_rail"});
	}
	if ((ramp !== undefined) && (ramp.addUnits !== undefined)) {
		console.log("PW: Init units: " + myUnits.length);
		// add wrapper units
		ramp.addUnits(myUnits).then(() => {
			// dispay wrappers if successful
			ramp.displayUnits();
		}).catch((e) => {
			// catch errors
			console.log("PW: error: " + e);
		});
	} else {
		adBlockerEnabled = true;
		console.log("PW: Init Units: Tyche not defined");
	}
}

// start billboard ad
function startAd(x,y) {
    console.log("PW: Start billboard");
	if ((ramp !== undefined) && (ramp.addUnits !== undefined)) {
		// create ad
		ramp.addUnits(bbUnit).then(() => {
			billboardEnabled = true;
			console.log("PW: Display billboard");
			// display is successful
			ramp.displayUnits();
			// set inital ad position
			// also sets visibility
			moveAd(x,y);
		}).catch((e) => {
			// catch errors
			console.log("PW: billboard error: " + e);
		});
	} else {
		adBlockerEnabled = true;
		console.log("PW: Start billboard: Tyche not defined");
	}
}

// stop billboard ad
function stopAd() {
	billboardEnabled = false;
    console.log("PW: End billboard");
	// hide ad
	document.getElementById("billboard").style.visibility = "hidden";
	if ((ramp !== undefined) && (ramp.destroyUnits !== undefined)) {
		// destroy ad
		ramp.destroyUnits("med_rect_atf");
	} else {
		console.log("PW: End billboard: Tyche not defined");
	}
}

// hide billboard ad
function hideAd() {
	document.getElementById("billboard").style.visibility = "hidden";
}

// show billboard ad
function showAd() {
	if (billboardEnabled) {
		document.getElementById("billboard").style.visibility = "visible";
	}
}

// refresh wrappers
// need to make sure that the 300x250 ad is destroyed
function refreshWrapper(msCampaign) {
	// skip out if ramp not intialized yet
	if (!inited) {
		return;
	}
	console.log("PW: refreshWrapper: " + msCampaign);
	// NOTE: you can check current path in console using ramp.settings.cp
	// get current units
	var curUnits = ramp.getUnits();
	console.log("PW: units: " + curUnits);
	// destroy any billboard ad first
	if (curUnits.indexOf("300x250_aft") != -1) {
		if ((ramp !== undefined) && (ramp.destroyUnits !== undefined)) {
			console.log("PW: destroy billboard");
			ramp.destroyUnits("med_rect_atf");
		}
	}
	var path = "/";
	if (isLargeScreen) {
		path = "large-screen";
	}
	// check for campaign that has linked wrappers
	// use name of MMSQ or VBB, not Quest
	switch(msCampaign) {
		case "TMNTMMSQ":
			path = "/1campaign";
			break;
	}
	// if current path has changed
	if (path != curPath) {
		console.log("PW: path has changed to: " + path);
		// save path
		curPath = path;
		if ((ramp !== undefined) && (ramp.destroyUnits !== undefined)) {
			// need to reset skyscraper units
			ramp.destroyUnits(["pw-160x600_atf","pw-160x600_btf"]).then(() => {
				console.log("PW: destroy wrappers successful");
				ramp.setPath(path).then(() => {
					console.log("PW: set path successful: " + path);
					// re-add wrapper units
					console.log("PW: reset wrapper units: " + units.length);
					ramp.addUnits(units).then(() => {
						// display wrappers if successful
						ramp.displayUnits();
					}).catch((e) => {
						// catch errors
						console.log("PW: addUnits error: " + e);
					});
				}).catch((e) =>{
					// catch errors
					console.log("PW: path error: " + e);
				});
			}).catch((e) =>{
				// catch errors
				console.log("PW: destroy error: " + e);
			});
		} else {
			adBlockerEnabled = true;
			console.log("PW: Refresh Wrapper: Tyche not defined");
		}
	}
}
