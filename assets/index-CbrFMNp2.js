import{S as It,C as E,P as Ut,W as Ot,a as Ft,A as Nt,b as jt,V as l,M as U,T as I,Q as gt,c as vt,d as g,R as Bt,e as Ht,f as Vt,g as L,O as Yt,B as ht,F as st,h as R,U as it,i as G,H as K,N as Wt,j as Gt,k as X,l as O,m as ct,I as Kt,n as F,D as ot,o as Zt,p as Xt,q as Qt,r as qt,s as $t,G as Jt,t as yt,u as Mt,v as te,w as ee,x as se,y as bt,z as ie}from"./three-CSotUPRX.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const n of o.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&s(n)}).observe(document,{childList:!0,subtree:!0});function e(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(i){if(i.ep)return;i.ep=!0;const o=e(i);fetch(i.href,o)}})();const oe=4042029,re=6,ne=1e6,ae=3e5,j={seed:oe,loopSeconds:re,defaultInstanceCount:ne,mobileInstanceFloor:ae};class le{renderer;scene;camera;canvas;resizeObserver;disposed=!1;constructor(t){this.scene=new It,this.scene.background=new E(328967),this.camera=new Ut(48,1,.1,200),this.camera.position.set(18,12,22),this.renderer=new Ot({antialias:!0,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.outputColorSpace=Ft,this.renderer.toneMapping=Nt,this.renderer.toneMappingExposure=1.05,this.renderer.setClearColor(328967,1),this.canvas=this.renderer.domElement,this.canvas.style.width="100%",this.canvas.style.height="100%",t.appendChild(this.canvas),this.resizeObserver=new ResizeObserver(()=>this.resize(t)),this.resizeObserver.observe(t),this.resize(t),this.canvas.addEventListener("webglcontextlost",this.onContextLost,!1),this.canvas.addEventListener("webglcontextrestored",this.onContextRestored,!1)}onContextLost=t=>{t.preventDefault(),console.warn("[Engine] WebGL context lost")};onContextRestored=()=>{console.info("[Engine] WebGL context restored"),this.renderer.setClearColor(328967,1)};resize(t=this.canvas.parentElement){if(this.disposed)return;const e=Math.max(1,t.clientWidth||window.innerWidth),s=Math.max(1,t.clientHeight||window.innerHeight);this.camera.aspect=e/s,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,s,!1)}get gl(){return this.renderer.getContext()}dispose(){this.disposed=!0,this.resizeObserver.disconnect(),this.canvas.removeEventListener("webglcontextlost",this.onContextLost),this.canvas.removeEventListener("webglcontextrestored",this.onContextRestored),this.renderer.dispose(),this.canvas.remove()}}function he(){try{return!!document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:!1})}catch{return!1}}const _t={type:"change"},ut={type:"start"},Tt={type:"end"},Y=new Bt,wt=new Ht,ce=Math.cos(70*Vt.DEG2RAD),b=new l,P=2*Math.PI,m={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},J=1e-6;class ue extends jt{constructor(t,e=null){super(t,e),this.state=m.NONE,this.enabled=!0,this.target=new l,this.cursor=new l,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:U.ROTATE,MIDDLE:U.DOLLY,RIGHT:U.PAN},this.touches={ONE:I.ROTATE,TWO:I.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new l,this._lastQuaternion=new gt,this._lastTargetPosition=new l,this._quat=new gt().setFromUnitVectors(t.up,new l(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new vt,this._sphericalDelta=new vt,this._scale=1,this._panOffset=new l,this._rotateStart=new g,this._rotateEnd=new g,this._rotateDelta=new g,this._panStart=new g,this._panEnd=new g,this._panDelta=new g,this._dollyStart=new g,this._dollyEnd=new g,this._dollyDelta=new g,this._dollyDirection=new l,this._mouse=new g,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=pe.bind(this),this._onPointerDown=de.bind(this),this._onPointerUp=me.bind(this),this._onContextMenu=we.bind(this),this._onMouseWheel=ve.bind(this),this._onKeyDown=ye.bind(this),this._onTouchStart=be.bind(this),this._onTouchMove=_e.bind(this),this._onMouseDown=fe.bind(this),this._onMouseMove=ge.bind(this),this._interceptControlDown=xe.bind(this),this._interceptControlUp=Pe.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(_t),this.update(),this.state=m.NONE}update(t=null){const e=this.object.position;b.copy(e).sub(this.target),b.applyQuaternion(this._quat),this._spherical.setFromVector3(b),this.autoRotate&&this.state===m.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let s=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(s)&&isFinite(i)&&(s<-Math.PI?s+=P:s>Math.PI&&(s-=P),i<-Math.PI?i+=P:i>Math.PI&&(i-=P),s<=i?this._spherical.theta=Math.max(s,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(s+i)/2?Math.max(s,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const n=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=n!=this._spherical.radius}if(b.setFromSpherical(this._spherical),b.applyQuaternion(this._quatInverse),e.copy(this.target).add(b),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let n=null;if(this.object.isPerspectiveCamera){const c=b.length();n=this._clampDistance(c*this._scale);const a=c-n;this.object.position.addScaledVector(this._dollyDirection,a),this.object.updateMatrixWorld(),o=!!a}else if(this.object.isOrthographicCamera){const c=new l(this._mouse.x,this._mouse.y,0);c.unproject(this.object);const a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=a!==this.object.zoom;const d=new l(this._mouse.x,this._mouse.y,0);d.unproject(this.object),this.object.position.sub(d).add(c),this.object.updateMatrixWorld(),n=b.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;n!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(n).add(this.object.position):(Y.origin.copy(this.object.position),Y.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Y.direction))<ce?this.object.lookAt(this.target):(wt.setFromNormalAndCoplanarPoint(this.object.up,this.target),Y.intersectPlane(wt,this.target))))}else if(this.object.isOrthographicCamera){const n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),n!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>J||8*(1-this._lastQuaternion.dot(this.object.quaternion))>J||this._lastTargetPosition.distanceToSquared(this.target)>J?(this.dispatchEvent(_t),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?P/60*this.autoRotateSpeed*t:P/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){b.setFromMatrixColumn(e,0),b.multiplyScalar(-t),this._panOffset.add(b)}_panUp(t,e){this.screenSpacePanning===!0?b.setFromMatrixColumn(e,1):(b.setFromMatrixColumn(e,0),b.crossVectors(this.object.up,b)),b.multiplyScalar(t),this._panOffset.add(b)}_pan(t,e){const s=this.domElement;if(this.object.isPerspectiveCamera){const i=this.object.position;b.copy(i).sub(this.target);let o=b.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/s.clientHeight,this.object.matrix),this._panUp(2*e*o/s.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/s.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/s.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const s=this.domElement.getBoundingClientRect(),i=t-s.left,o=e-s.top,n=s.width,c=s.height;this._mouse.x=i/n*2-1,this._mouse.y=-(o/c)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(P*this._rotateDelta.x/e.clientHeight),this._rotateUp(P*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(P*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-P*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(P*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-P*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),s=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._rotateStart.set(s,i)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),s=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panStart.set(s,i)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),s=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(s*s+i*i);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const s=this._getSecondPointerPosition(t),i=.5*(t.pageX+s.x),o=.5*(t.pageY+s.y);this._rotateEnd.set(i,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(P*this._rotateDelta.x/e.clientHeight),this._rotateUp(P*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),s=.5*(t.pageX+e.x),i=.5*(t.pageY+e.y);this._panEnd.set(s,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),s=t.pageX-e.x,i=t.pageY-e.y,o=Math.sqrt(s*s+i*i);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const n=(t.pageX+e.x)*.5,c=(t.pageY+e.y)*.5;this._updateZoomParameters(n,c)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new g,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,s={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:s.deltaY*=16;break;case 2:s.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(s.deltaY*=10),s}}function de(r){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(r.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(r)&&(this._addPointer(r),r.pointerType==="touch"?this._onTouchStart(r):this._onMouseDown(r)))}function pe(r){this.enabled!==!1&&(r.pointerType==="touch"?this._onTouchMove(r):this._onMouseMove(r))}function me(r){switch(this._removePointer(r),this._pointers.length){case 0:this.domElement.releasePointerCapture(r.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Tt),this.state=m.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function fe(r){let t;switch(r.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case U.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(r),this.state=m.DOLLY;break;case U.ROTATE:if(r.ctrlKey||r.metaKey||r.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(r),this.state=m.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(r),this.state=m.ROTATE}break;case U.PAN:if(r.ctrlKey||r.metaKey||r.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(r),this.state=m.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(r),this.state=m.PAN}break;default:this.state=m.NONE}this.state!==m.NONE&&this.dispatchEvent(ut)}function ge(r){switch(this.state){case m.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(r);break;case m.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(r);break;case m.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(r);break}}function ve(r){this.enabled===!1||this.enableZoom===!1||this.state!==m.NONE||(r.preventDefault(),this.dispatchEvent(ut),this._handleMouseWheel(this._customWheelEvent(r)),this.dispatchEvent(Tt))}function ye(r){this.enabled!==!1&&this._handleKeyDown(r)}function be(r){switch(this._trackPointer(r),this._pointers.length){case 1:switch(this.touches.ONE){case I.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(r),this.state=m.TOUCH_ROTATE;break;case I.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(r),this.state=m.TOUCH_PAN;break;default:this.state=m.NONE}break;case 2:switch(this.touches.TWO){case I.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(r),this.state=m.TOUCH_DOLLY_PAN;break;case I.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(r),this.state=m.TOUCH_DOLLY_ROTATE;break;default:this.state=m.NONE}break;default:this.state=m.NONE}this.state!==m.NONE&&this.dispatchEvent(ut)}function _e(r){switch(this._trackPointer(r),this.state){case m.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(r),this.update();break;case m.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(r),this.update();break;case m.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(r),this.update();break;case m.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(r),this.update();break;default:this.state=m.NONE}}function we(r){this.enabled!==!1&&r.preventDefault()}function xe(r){r.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Pe(r){r.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class B{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Me=new Yt(-1,1,1,-1,0,1);class Te extends ht{constructor(){super(),this.setAttribute("position",new st([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new st([0,2,0,0,2,0],2))}}const Ce=new Te;class Ct{constructor(t){this._mesh=new L(Ce,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Me)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}const St={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Et extends B{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof R?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=it.clone(t.uniforms),this.material=new R({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Ct(this.material)}render(t,e,s){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=s.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class xt extends B{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,s){const i=t.getContext(),o=t.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let n,c;this.inverse?(n=0,c=1):(n=1,c=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),o.buffers.stencil.setFunc(i.ALWAYS,n,4294967295),o.buffers.stencil.setClear(c),o.buffers.stencil.setLocked(!0),t.setRenderTarget(s),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(i.EQUAL,1,4294967295),o.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),o.buffers.stencil.setLocked(!0)}}class Se extends B{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class Ee{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const s=t.getSize(new g);this._width=s.width,this._height=s.height,e=new G(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:K}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Et(St),this.copyPass.material.blending=Wt,this.clock=new Gt}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let s=!1;for(let i=0,o=this.passes.length;i<o;i++){const n=this.passes[i];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),n.render(this.renderer,this.writeBuffer,this.readBuffer,t,s),n.needsSwap){if(s){const c=this.renderer.getContext(),a=this.renderer.state.buffers.stencil;a.setFunc(c.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),a.setFunc(c.EQUAL,1,4294967295)}this.swapBuffers()}xt!==void 0&&(n instanceof xt?s=!0:n instanceof Se&&(s=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new g);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const s=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(s,i),this.renderTarget2.setSize(s,i);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(s,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class De extends B{constructor(t,e,s=null,i=null,o=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=s,this.clearColor=i,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new E}render(t,e,s){const i=t.autoClear;t.autoClear=!1;let o,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(o=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:s),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),t.autoClear=i}}const Ae={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new E(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class N extends B{constructor(t,e,s,i){super(),this.strength=e!==void 0?e:1,this.radius=s,this.threshold=i,this.resolution=t!==void 0?new g(t.x,t.y):new g(256,256),this.clearColor=new E(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new G(o,n,{type:K}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const x=new G(o,n,{type:K});x.texture.name="UnrealBloomPass.h"+u,x.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(x);const w=new G(o,n,{type:K});w.texture.name="UnrealBloomPass.v"+u,w.texture.generateMipmaps=!1,this.renderTargetsVertical.push(w),o=Math.round(o/2),n=Math.round(n/2)}const c=Ae;this.highPassUniforms=it.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new R({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];const a=[3,5,7,9,11];o=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(a[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new g(1/o,1/n),o=Math.round(o/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const d=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=d,this.bloomTintColors=[new l(1,1,1),new l(1,1,1),new l(1,1,1),new l(1,1,1),new l(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const p=St;this.copyUniforms=it.clone(p.uniforms),this.blendMaterial=new R({uniforms:this.copyUniforms,vertexShader:p.vertexShader,fragmentShader:p.fragmentShader,blending:X,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new E,this.oldClearAlpha=1,this.basic=new O,this.fsQuad=new Ct(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let s=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(s,i);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(s,i),this.renderTargetsVertical[o].setSize(s,i),this.separableBlurMaterials[o].uniforms.invSize.value=new g(1/s,1/i),s=Math.round(s/2),i=Math.round(i/2)}render(t,e,s,i,o){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const n=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),o&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=s.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=s.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let c=this.renderTargetBright;for(let a=0;a<this.nMips;a++)this.fsQuad.material=this.separableBlurMaterials[a],this.separableBlurMaterials[a].uniforms.colorTexture.value=c.texture,this.separableBlurMaterials[a].uniforms.direction.value=N.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[a]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[a].uniforms.colorTexture.value=this.renderTargetsHorizontal[a].texture,this.separableBlurMaterials[a].uniforms.direction.value=N.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[a]),t.clear(),this.fsQuad.render(t),c=this.renderTargetsVertical[a];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(s),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=n}getSeparableBlurMaterial(t){const e=[];for(let s=0;s<t;s++)e.push(.39894*Math.exp(-.5*s*s/(t*t))/t);return new R({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new g(.5,.5)},direction:{value:new g(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new R({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}N.BlurDirectionX=new g(1,0);N.BlurDirectionY=new g(0,1);const Re={uniforms:{tDiffuse:{value:null},uTime:{value:0},uGrain:{value:.035},uVignette:{value:.45}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uVignette;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float n = hash(vUv * vec2(1920.0, 1080.0) + uTime * 60.0) - 0.5;
      color.rgb += n * uGrain;

      vec2 centered = vUv * 2.0 - 1.0;
      float vig = 1.0 - dot(centered, centered) * uVignette;
      color.rgb *= clamp(vig, 0.0, 1.0);

      gl_FragColor = color;
    }
  `};class Le{composer;bloom;grainPass;bloomEnabled=!0;constructor(t,e,s){this.composer=new Ee(t),this.composer.addPass(new De(e,s));const i=t.getSize(new g);this.bloom=new N(i.clone(),.35,.6,.85),this.composer.addPass(this.bloom),this.grainPass=new Et(Re),this.composer.addPass(this.grainPass)}setSize(t,e){this.composer.setSize(t,e),this.bloom.setSize(t,e)}setBloomEnabled(t){this.bloomEnabled!==t&&(this.bloomEnabled=t,this.bloom.enabled=t,this.bloom.strength=t?.35:0)}setTime(t){this.grainPass.uniforms.uTime.value=t}render(){this.composer.render()}dispose(){this.composer.dispose()}}const Pt=[{id:"overview",label:"Overview",position:new l(18,12,22),target:new l(0,2,0)},{id:"skyline",label:"Skyline Core",position:new l(6,5,10),target:new l(0,1.5,0)},{id:"vortex",label:"Vortex Field",position:new l(-14,8,8),target:new l(0,3,0)},{id:"ring",label:"Accretion Ring",position:new l(0,4,16),target:new l(0,1,0)},{id:"top",label:"Top-Down Telemetry",position:new l(.1,28,.1),target:new l(0,0,0)}];class ze{constructor(t,e){this.camera=t,this.controls=new ue(t,e),this.controls.enableDamping=!0,this.controls.dampingFactor=.04,this.controls.minPolarAngle=.15,this.controls.maxPolarAngle=Math.PI*.48,this.controls.minDistance=4,this.controls.maxDistance=60,this.controls.target.copy(this.lookTarget),this.controls.update(),this.captureCurve=new ct([new l(18,12,22),new l(8,9,20),new l(-12,10,14),new l(-16,7,-4),new l(-6,11,-18),new l(10,8,-16),new l(20,10,-2),new l(18,12,22)],!0,"centripetal")}controls;presets=Pt;captureCurve;captureMode=!1;targetPreset=Pt[0];lerpPos=new l;lerpTarget=new l;lookTarget=new l(0,2,0);transitioning=!1;setCaptureMode(t){this.captureMode=t,this.controls.enabled=!t}setPreset(t){const e=this.presets.find(s=>s.id===t)??this.presets.find(s=>s.id===ke(t))??this.presets[0];this.targetPreset=e,this.lerpPos.copy(this.camera.position),this.lerpTarget.copy(this.controls.target),this.transitioning=!0}get activePreset(){return this.targetPreset}updateInteractive(t){if(!this.captureMode){if(this.transitioning){const e=1-Math.exp(-3.2*t);this.lerpPos.lerp(this.targetPreset.position,e),this.lerpTarget.lerp(this.targetPreset.target,e),this.camera.position.copy(this.lerpPos),this.controls.target.copy(this.lerpTarget),this.lerpPos.distanceTo(this.targetPreset.position)<.05&&this.lerpTarget.distanceTo(this.targetPreset.target)<.05&&(this.transitioning=!1)}this.controls.update()}}setLoopProgress(t){const e=(t%1+1)%1,s=this.captureCurve.getPointAt(e),i=new l(0,2.2+Math.sin(e*Math.PI*2)*.6,0);this.camera.position.copy(s),this.camera.lookAt(i),this.controls.target.copy(i)}}function ke(r){switch(r){case"1":return"overview";case"2":return"skyline";case"3":return"ring";case"4":return"top";case"vortex":return"vortex";default:return"overview"}}class Ie{buffer;index=0;filled=0;coolDown=0;currentCount;maxCount;floor;step;constructor(t,e,s=3e5,i=1e5){this.buffer=new Float32Array(60),this.maxCount=t,this.floor=s,this.step=i,this.currentCount=Math.min(t,Math.max(s,e))}get instanceCount(){return this.currentCount}get averageFrameMs(){if(this.filled===0)return 16.67;let t=0;for(let e=0;e<this.filled;e++)t+=this.buffer[e];return t/this.filled}sample(t,e){if(this.buffer[this.index]=t,this.index=(this.index+1)%this.buffer.length,this.filled=Math.min(this.filled+1,this.buffer.length),!e){this.coolDown>0&&(this.coolDown-=1);const s=this.averageFrameMs;this.coolDown===0&&this.filled>=45&&(s>18.5&&this.currentCount>this.floor?(this.currentCount=Math.max(this.floor,this.currentCount-this.step),this.coolDown=90):s<14.5&&this.currentCount<this.maxCount&&(this.currentCount=Math.min(this.maxCount,this.currentCount+this.step),this.coolDown=120))}return{instanceCount:this.currentCount,maxCount:this.maxCount,averageFrameMs:this.averageFrameMs,throttled:this.currentCount<this.maxCount}}}function Ue(r,t,e){if(r!=null&&Number.isFinite(r)&&r>0)return Math.min(t,Math.max(5e4,Math.floor(r)));const s=navigator,i=navigator.hardwareConcurrency||8,o=s.deviceMemory??8;return/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||i<=4||o<=4?Math.min(t,e):t}const Oe=`precision highp float;\r
\r
#include "./common/curlNoise3D.glsl"\r
\r
attribute vec4 aSeed;\r
attribute vec3 aHomePos;\r
attribute vec3 aTargetPos;\r
\r
uniform float uTime;\r
uniform float uLoopProgress;\r
uniform vec3 uMouseRay;\r
uniform float uCommitIntensity;\r
uniform vec4 uRepoNodes[6];\r
uniform float uReducedMotion;\r
\r
varying float vStretch;\r
varying float vLayer;\r
varying float vDepth;\r
varying float vPacket;\r
varying vec3 vWorldPos;\r
\r
vec3 cubicBezier(vec3 a, vec3 b, vec3 c, vec3 d, float t) {\r
  float u = 1.0 - t;\r
  return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;\r
}\r
\r
vec3 cubicBezierDeriv(vec3 a, vec3 b, vec3 c, vec3 d, float t) {\r
  float u = 1.0 - t;\r
  return 3.0 * u * u * (b - a) + 6.0 * u * t * (c - b) + 3.0 * t * t * (d - c);\r
}\r
\r
mat3 orientAlong(vec3 dir) {\r
  vec3 z = normalize(dir);\r
  vec3 up = abs(z.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);\r
  vec3 x = normalize(cross(up, z));\r
  vec3 y = cross(z, x);\r
  return mat3(x, y, z);\r
}\r
\r
vec3 repoPull(vec3 p) {\r
  vec3 force = vec3(0.0);\r
  for (int i = 0; i < 6; i++) {\r
    vec3 n = uRepoNodes[i].xyz;\r
    float mass = uRepoNodes[i].w;\r
    vec3 d = n - p;\r
    float dist = max(length(d), 0.35);\r
    force += normalize(d) * (mass / (dist * dist));\r
  }\r
  return force;\r
}\r
\r
vec3 mouseForce(vec3 p) {\r
  vec3 d = p - uMouseRay;\r
  float dist = length(d);\r
  if (dist > 8.0 || dist < 0.001) return vec3(0.0);\r
  float strength = (1.0 - dist / 8.0);\r
  strength *= strength;\r
  vec3 radial = normalize(d) * strength * 1.8;\r
  vec3 tangent = normalize(cross(d, vec3(0.0, 1.0, 0.0))) * strength * 2.4;\r
  return radial + tangent;\r
}\r
\r
void main() {\r
  float phase = aSeed.x;\r
  float scale = aSeed.y;\r
  float speed = aSeed.z;\r
  float layer = aSeed.w;\r
  vLayer = layer;\r
\r
  float loopT = uLoopProgress;\r
  float motionScale = mix(1.0, 0.12, clamp(uReducedMotion, 0.0, 1.0));\r
  float t = loopT * 6.28318530718;\r
\r
  vec3 worldPos = aHomePos;\r
  vec3 velocity = vec3(0.0, 0.0, 1.0);\r
  float stretch = 1.0;\r
  float packet = 0.0;\r
\r
  if (layer < 0.5) {\r
    // Layer 0 — curl-noise filaments\r
    float flowT = loopT * speed * motionScale;\r
    vec3 sampleP = aHomePos * 0.085 + vec3(0.0, flowT * 2.4, 0.0);\r
    vec3 curl = curlNoise3D(sampleP, loopT);\r
    vec3 pull = repoPull(aHomePos) * 0.35;\r
    vec3 mouse = mouseForce(aHomePos) * motionScale;\r
    worldPos = aHomePos + (curl * 2.8 + pull + mouse) * (0.55 + 0.45 * uCommitIntensity);\r
    // Mild orbital drift so filaments circulate\r
    float ang = t * 0.08 * speed + phase;\r
    worldPos.xz += vec2(cos(ang), sin(ang)) * 0.35;\r
    velocity = curl + pull * 0.25;\r
    stretch = 1.0 + length(velocity) * 2.2;\r
  } else if (layer < 1.5) {\r
    // Layer 1 — Keplerian debris belt\r
    // aHomePos.x = radius, .y = tilt phase, .z = vertical amp\r
    // aTargetPos = orbital plane normal approximation (tilt axis)\r
    float radius = max(aHomePos.x, 2.0);\r
    float omega = 0.35 * pow(radius, -1.5) * speed * motionScale;\r
    float theta = phase * 6.28318530718 + t * omega * 40.0;\r
    float tilt = 0.22 + aHomePos.y * 0.15;\r
    float yOsc = sin(t * speed * 1.7 + phase * 6.28318530718) * aHomePos.z;\r
    vec3 ring = vec3(cos(theta) * radius, yOsc, sin(theta) * radius);\r
    // Apply tilt around Z then slight around X\r
    float cy = cos(tilt);\r
    float sy = sin(tilt);\r
    worldPos = vec3(ring.x, ring.y * cy - ring.z * sy, ring.y * sy + ring.z * cy);\r
    worldPos += aTargetPos * 0.15;\r
    velocity = vec3(-sin(theta) * radius * omega, cos(t * speed + phase) * aHomePos.z * 0.2, cos(theta) * radius * omega);\r
    stretch = 1.0 + length(velocity) * 1.4;\r
  } else {\r
    // Layer 2 — high-velocity commit packets on cubic Bezier\r
    packet = 1.0;\r
    float fireRate = mix(0.35, 1.4, uCommitIntensity) * speed;\r
    float localT = fract(loopT * fireRate + phase);\r
    // Ease for cinematic pulse\r
    float eased = localT * localT * (3.0 - 2.0 * localT);\r
    vec3 p0 = aHomePos;\r
    vec3 p3 = aTargetPos;\r
    vec3 mid = (p0 + p3) * 0.5;\r
    vec3 lift = vec3(0.0, 4.0 + scale * 6.0, 0.0);\r
    vec3 side = normalize(cross(p3 - p0, vec3(0.0, 1.0, 0.0)) + vec3(0.001)) * (phase - 0.5) * 3.0;\r
    vec3 p1 = mix(p0, mid, 0.35) + lift * 0.55 + side;\r
    vec3 p2 = mix(mid, p3, 0.65) + lift * 0.85 - side * 0.4;\r
    worldPos = cubicBezier(p0, p1, p2, p3, eased);\r
    velocity = cubicBezierDeriv(p0, p1, p2, p3, eased);\r
    stretch = 1.4 + length(velocity) * 0.08;\r
  }\r
\r
  vWorldPos = worldPos;\r
  vStretch = stretch;\r
  vPacket = packet;\r
\r
  vec3 oriented = orientAlong(normalize(velocity + vec3(0.0001))) * (position * vec3(scale, scale, scale * stretch));\r
  vec4 mvPosition = modelViewMatrix * vec4(worldPos + oriented, 1.0);\r
  vDepth = -mvPosition.z;\r
  gl_Position = projectionMatrix * mvPosition;\r
}\r
`,Fe=`precision highp float;\r
\r
uniform float uCommitIntensity;\r
uniform float uTime;\r
\r
varying float vStretch;\r
varying float vLayer;\r
varying float vDepth;\r
varying float vPacket;\r
varying vec3 vWorldPos;\r
\r
void main() {\r
  // Soft triangular shard — discard hard edges via barycentric-ish UV from gl_PointCoord alternative:\r
  // For mesh triangles we use face proximity via length from centroid projected in clip — approximate with depth fade.\r
  float depthFade = clamp(1.0 - vDepth / 55.0, 0.08, 1.0);\r
\r
  vec3 silver = vec3(0.894, 0.894, 0.906); // #E4E4E7\r
  vec3 muted = vec3(0.443, 0.443, 0.478);  // #71717A\r
  vec3 cyan = vec3(0.220, 0.741, 0.973);   // #38BDF8\r
  vec3 indigo = vec3(0.506, 0.549, 0.973); // #818CF8\r
\r
  vec3 baseCol = mix(muted, silver, 0.55);\r
  float glow = clamp((vStretch - 1.0) * 0.35, 0.0, 1.0);\r
\r
  if (vLayer < 0.5) {\r
    baseCol = mix(muted, silver, 0.55 + glow * 0.35);\r
    baseCol = mix(baseCol, cyan, 0.2 + glow * 0.45 * uCommitIntensity);\r
  } else if (vLayer < 1.5) {\r
    baseCol = mix(muted, silver, 0.4 + glow * 0.35);\r
  } else {\r
    float pulse = 0.55 + 0.45 * sin(uTime * 8.0 + vWorldPos.x * 0.4);\r
    baseCol = mix(cyan, indigo, clamp(uCommitIntensity * 0.85 + glow * 0.3, 0.0, 1.0));\r
    baseCol *= 0.85 + 0.55 * pulse;\r
  }\r
\r
  float alpha = mix(0.32, 0.95, depthFade);\r
  alpha *= mix(0.7, 1.0, glow);\r
  if (vPacket > 0.5) {\r
    alpha = mix(0.7, 1.0, depthFade);\r
  }\r
\r
  // Velocity-stretch glow rim\r
  float rim = smoothstep(0.0, 1.0, glow) * 0.35;\r
  baseCol += cyan * rim * (0.4 + 0.6 * uCommitIntensity);\r
\r
  gl_FragColor = vec4(baseCol, alpha);\r
}\r
`;class Ne{state;constructor(t){this.state=t>>>0}next(){let t=this.state+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}range(t,e){return t+this.next()*(e-t)}int(t,e){return Math.floor(this.range(t,e))}onSphere(t){const e=this.next(),s=this.next(),i=2*Math.PI*e,o=Math.acos(2*s-1),n=Math.sin(o);return[t*n*Math.cos(i),t*Math.cos(o),t*n*Math.sin(i)]}inDisk(t,e=.2){const s=this.next()*Math.PI*2,i=Math.sqrt(this.next())*t;return[i*Math.cos(s),(this.next()-.5)*e,i*Math.sin(s)]}}const rt=82e4,nt=14e4,Dt=4e4,k=rt+nt+Dt;function je(r=1){const t=new ht,e=.045*r,s=new Float32Array([0,e*1.4,0,-e,-e*.7,e*.2,e,-e*.7,-e*.2]);return t.setAttribute("position",new Xt(s,3)),t.computeVertexNormals(),t}function tt(){return new Promise(r=>{typeof requestIdleCallback=="function"?requestIdleCallback(()=>r(),{timeout:32}):setTimeout(r,0)})}function Be(r){if(r>=k)return{l0:rt,l1:nt,l2:Dt};const t=Math.floor(r*(rt/k)),e=Math.floor(r*(nt/k)),s=Math.max(0,r-t-e);return{l0:t,l1:e,l2:s}}class dt{mesh;material;geometry;maxCount;repoNodes=[new l(6,3,4),new l(-5,4,3),new l(3,5,-6),new l(-4,3,-5),new l(7,4,-1),new l(-7,3,1)];repoMasses=[1.2,1,.9,.85,.8,.75];constructor(t,e,s){this.geometry=t,this.material=e,this.maxCount=s,this.mesh=new L(t,e),this.mesh.frustumCulled=!1,this.mesh.name="MillionAssetField"}static async create(t){const e=t.maxCount??k,s=new Ne(t.seed),i=je(t.shardScale??1),o=new Kt,n=i.getAttribute("position"),c=i.getAttribute("normal");n&&o.setAttribute("position",n),c&&o.setAttribute("normal",c),i.index&&o.setIndex(i.index);const a=new Float32Array(e*4),d=new Float32Array(e*3),p=new Float32Array(e*3),u=Be(e);let x=0;const w=5e4;for(let y=0;y<u.l0;y++){const h=x++,[z,M,A]=s.onSphere(s.range(3.5,16));a[h*4]=s.next(),a[h*4+1]=s.range(.6,1.6),a[h*4+2]=s.range(.55,1.35),a[h*4+3]=0,d[h*3]=z,d[h*3+1]=M*.55+2,d[h*3+2]=A,p[h*3]=0,p[h*3+1]=1,p[h*3+2]=0,y>0&&y%w===0&&await tt()}for(let y=0;y<u.l1;y++){const h=x++;a[h*4]=s.next(),a[h*4+1]=s.range(.5,1.2),a[h*4+2]=s.range(.7,1.4),a[h*4+3]=1,d[h*3]=s.range(8,18),d[h*3+1]=s.next(),d[h*3+2]=s.range(.15,1.1),p[h*3]=s.range(-.3,.3),p[h*3+1]=1,p[h*3+2]=s.range(-.3,.3),y>0&&y%w===0&&await tt()}for(let y=0;y<u.l2;y++){const h=x++,M=y%6/6*Math.PI*2+s.range(-.25,.25),A=9+s.range(-1,1.5);a[h*4]=s.next(),a[h*4+1]=s.range(.8,1.8),a[h*4+2]=s.range(.6,1.5),a[h*4+3]=2,d[h*3]=Math.cos(M)*A,d[h*3+1]=2.5+s.range(0,2),d[h*3+2]=Math.sin(M)*A,p[h*3]=s.range(-2.5,2.5),p[h*3+1]=s.range(.5,3.5),p[h*3+2]=s.range(-2.5,2.5),y>0&&y%w===0&&await tt()}const v=new F(a,4);v.setUsage(ot),o.setAttribute("aSeed",v),o.setAttribute("aHomePos",new F(d,3)),o.setAttribute("aTargetPos",new F(p,3)),o.instanceCount=e;const S=new R({vertexShader:Oe,fragmentShader:Fe,transparent:!0,depthWrite:!1,blending:X,uniforms:{uTime:{value:0},uLoopProgress:{value:0},uMouseRay:{value:new l(999,999,999)},uCommitIntensity:{value:.55},uRepoNodes:{value:Array.from({length:6},()=>new Zt)},uReducedMotion:{value:0}}}),D=new dt(o,S,e);return D.syncRepoUniforms(),D}setInstanceCount(t){this.geometry.instanceCount=Math.max(1,Math.min(this.maxCount,Math.floor(t)))}get instanceCount(){return this.geometry.instanceCount}setTime(t,e){this.material.uniforms.uTime.value=t,this.material.uniforms.uLoopProgress.value=e}setMouseRay(t){this.material.uniforms.uMouseRay.value.copy(t)}setCommitIntensity(t){this.material.uniforms.uCommitIntensity.value=Math.min(1,Math.max(.1,t))}setReducedMotion(t){this.material.uniforms.uReducedMotion.value=t?1:0}setRepoNodes(t){for(let e=0;e<6;e++){const s=t[e],i=e/6*Math.PI*2,o=9.5,n=s?.6+Math.min(1.8,Math.log10(s.stargazerCount+10)*.55+s.commitCount/5e3):.5;this.repoNodes[e].set(Math.cos(i)*o,2.8+e%3*.4,Math.sin(i)*o),this.repoMasses[e]=n}this.syncRepoUniforms()}getRepoWorldPositions(){return this.repoNodes.map(t=>t.clone())}syncRepoUniforms(){const t=this.material.uniforms.uRepoNodes.value;for(let e=0;e<6;e++){const s=this.repoNodes[e];t[e].set(s.x,s.y,s.z,this.repoMasses[e])}}dispose(){this.geometry.dispose(),this.material.dispose()}}const He=`precision highp float;\r
\r
attribute float aHeight;\r
attribute float aIntensity;\r
attribute vec2 aGridUV;\r
\r
uniform float uTime;\r
uniform float uLoopProgress;\r
uniform float uReducedMotion;\r
\r
varying float vHeight;\r
varying float vIntensity;\r
varying vec2 vGridUV;\r
varying vec3 vNormal;\r
varying vec3 vViewDir;\r
varying vec3 vWorldPos;\r
varying float vPulse;\r
\r
void main() {\r
  vHeight = aHeight;\r
  vIntensity = aIntensity;\r
  vGridUV = aGridUV;\r
\r
  float motion = mix(1.0, 0.15, clamp(uReducedMotion, 0.0, 1.0));\r
  // Loop-periodic radial pulse every ~4s within the 6s loop\r
  float pulsePhase = fract(uLoopProgress * (6.0 / 4.0));\r
  float dist = length(aGridUV - vec2(0.5));\r
  float wave = sin((dist * 10.0 - pulsePhase * 6.28318530718) * motion);\r
  vPulse = max(0.0, wave) * aIntensity;\r
\r
  float breathe = 1.0 + 0.035 * sin(uLoopProgress * 6.28318530718 + aGridUV.x * 4.0) * motion;\r
  vec3 pos = position;\r
  pos.y *= aHeight * breathe;\r
  pos.y += vPulse * 0.15;\r
\r
  #ifdef USE_INSTANCING\r
    vec4 world = modelMatrix * instanceMatrix * vec4(pos, 1.0);\r
    vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);\r
  #else\r
    vec4 world = modelMatrix * vec4(pos, 1.0);\r
    vNormal = normalize(mat3(modelMatrix) * normal);\r
  #endif\r
\r
  vWorldPos = world.xyz;\r
  vViewDir = normalize(cameraPosition - world.xyz);\r
  gl_Position = projectionMatrix * viewMatrix * world;\r
}\r
`,Ve=`precision highp float;\r
\r
varying float vHeight;\r
varying float vIntensity;\r
varying vec2 vGridUV;\r
varying vec3 vNormal;\r
varying vec3 vViewDir;\r
varying vec3 vWorldPos;\r
varying float vPulse;\r
\r
uniform float uCommitIntensity;\r
\r
float proceduralEdge(vec3 pos, float height) {\r
  // Chamfered pillar: highlight near horizontal edges and vertical corners\r
  float yNorm = clamp(pos.y / max(height, 0.001), 0.0, 1.0);\r
  float topEdge = smoothstep(0.92, 1.0, yNorm) + smoothstep(0.08, 0.0, yNorm);\r
  // Approximate corner wires via abs of local XZ from axis — world space grid\r
  float wx = abs(fract(vGridUV.x * 52.0) - 0.5);\r
  float wz = abs(fract(vGridUV.y * 7.0) - 0.5);\r
  float corner = 1.0 - smoothstep(0.0, 0.08, min(wx, wz) * 2.0);\r
  return clamp(topEdge * 0.65 + corner * 0.9, 0.0, 1.0);\r
}\r
\r
void main() {\r
  vec3 obsidian = vec3(0.02, 0.02, 0.028);\r
  vec3 silver = vec3(0.894, 0.894, 0.906);\r
  vec3 cyan = vec3(0.220, 0.741, 0.973);\r
  vec3 indigo = vec3(0.506, 0.549, 0.973);\r
\r
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.0);\r
  float edge = proceduralEdge(vWorldPos, vHeight);\r
\r
  vec3 col = obsidian;\r
  col += silver * fresnel * 0.55;\r
  col += mix(cyan, indigo, vIntensity) * edge * (0.35 + 0.65 * uCommitIntensity);\r
  col += mix(cyan, silver, 0.4) * vPulse * 0.45;\r
\r
  // Smoked glass interior darkening with height\r
  col *= 0.75 + 0.25 * clamp(vIntensity, 0.0, 1.0);\r
\r
  float alpha = 0.88 + fresnel * 0.1;\r
  gl_FragColor = vec4(col, alpha);\r
}\r
`,Z=52,at=7,W=Z*at;class Ye{mesh;material;heights=new Float32Array(W);intensities=new Float32Array(W);constructor(t){const e=new Qt(.22,1,.22,1,1,1);this.material=new R({vertexShader:He,fragmentShader:Ve,transparent:!0,uniforms:{uTime:{value:0},uLoopProgress:{value:0},uCommitIntensity:{value:.55},uReducedMotion:{value:0}}}),this.mesh=new qt(e,this.material,W),this.mesh.frustumCulled=!1,this.mesh.name="ContributionCore";const s=new F(this.heights,1),i=new F(this.intensities,1),o=new F(new Float32Array(W*2),2);s.setUsage(ot),i.setUsage(ot),this.mesh.geometry.setAttribute("aHeight",s),this.mesh.geometry.setAttribute("aIntensity",i),this.mesh.geometry.setAttribute("aGridUV",o),this.applyCalendar(t)}applyCalendar(t){const e=t.weeks.slice(-Z),s=new $t,i=.32,o=.32,n=-16.32/2,c=-1.92/2;let a=1;for(const u of e)for(const x of u.contributionDays)a=Math.max(a,x.contributionCount);const d=this.mesh.geometry.getAttribute("aGridUV");let p=0;for(let u=0;u<Z;u++){const x=e[u];for(let w=0;w<at;w++){const S=x?.contributionDays[w]?.contributionCount??0,y=.15+Math.pow(S,.75)*.55,h=S/a;this.heights[p]=y,this.intensities[p]=h,s.position.set(n+u*i,0,c+w*o),s.scale.set(1,1,1),s.updateMatrix(),this.mesh.setMatrixAt(p,s.matrix),this.mesh.setColorAt(p,new E(789520)),d.setXY(p,u/(Z-1),w/(at-1)),p++}}this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.mesh.geometry.getAttribute("aHeight").needsUpdate=!0,this.mesh.geometry.getAttribute("aIntensity").needsUpdate=!0,d.needsUpdate=!0}setTime(t,e){this.material.uniforms.uTime.value=t,this.material.uniforms.uLoopProgress.value=e}setCommitIntensity(t){this.material.uniforms.uCommitIntensity.value=t}setReducedMotion(t){this.material.uniforms.uReducedMotion.value=t?1:0}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}}class We{group=new Jt;beacons=[];arcs=[];repos=[];positions=[];constructor(){this.group.name="RepoBeaconNodes"}update(t,e){this.clear(),this.repos=t.slice(0,6),this.positions=e.slice(0,6);for(let i=0;i<this.repos.length;i++){const o=this.repos[i],n=this.positions[i]??new l,c=new E(o.primaryLanguage?.color||"#38BDF8"),a=new L(new yt(.28,16,16),new O({color:c,transparent:!0,opacity:.92}));a.position.copy(n),a.userData.repo=o,this.group.add(a),this.beacons.push(a);const d=new L(new yt(.48,12,12),new O({color:c,transparent:!0,opacity:.18,blending:X,depthWrite:!1}));d.position.copy(n),this.group.add(d),this.beacons.push(d);const p=new l((Math.random()-.5)*2,1.2+Math.random(),(Math.random()-.5)*2),u=n.clone().lerp(p,.5);u.y+=3.5;const x=new ct([n.clone(),u,p]),w=new Mt(x,32,.025,6,!1),v=new L(w,new O({color:new E("#818CF8"),transparent:!0,opacity:.35,blending:X,depthWrite:!1}));this.group.add(v),this.arcs.push(v)}const s=Ge(10.2,64,new E("#27272A"));this.group.add(s)}pick(t,e){let s=null,i=1/0;for(let o=0;o<this.beacons.length;o++){const n=this.beacons[o],c=n.userData.repo;if(!c)continue;const d=n.position.clone().sub(t).dot(e);if(d<0)continue;t.clone().add(e.clone().multiplyScalar(d)).distanceTo(n.position)<.6&&d<i&&(i=d,s={repo:c,position:n.position.clone()})}return s}clear(){for(const t of[...this.beacons,...this.arcs])this.group.remove(t),t.geometry.dispose(),t.material.dispose();for(this.beacons=[],this.arcs=[];this.group.children.length;){const t=this.group.children[0];this.group.remove(t),t.geometry&&t.geometry.dispose(),t.material?.dispose()}}dispose(){this.clear()}}function Ge(r,t,e){const s=[];for(let c=0;c<=t;c++){const a=c/t*Math.PI*2;s.push(Math.cos(a)*r,.02,Math.sin(a)*r)}new ht().setAttribute("position",new st(s,3));const o=[];for(let c=0;c<=t;c++){const a=c/t*Math.PI*2;o.push(new l(Math.cos(a)*r,.02,Math.sin(a)*r))}const n=new Mt(new ct(o,!0),t,.02,5,!0);return new L(n,new O({color:e,transparent:!0,opacity:.45}))}class Ke{constructor(t,e){this.callbacks=e,this.root=document.createElement("div"),this.root.id="spatial-hud",this.root.innerHTML=`
      <style>
        #spatial-hud {
          position: fixed;
          inset: 0;
          pointer-events: none;
          font-family: "JetBrains Mono", "Geist Mono", ui-monospace, monospace;
          font-variant-numeric: tabular-nums;
          color: #E4E4E7;
          z-index: 10;
        }
        #spatial-hud .panel {
          pointer-events: auto;
          background: rgba(12, 12, 16, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(14px);
          border-radius: 10px;
          padding: 0.7rem 0.85rem;
        }
        #spatial-hud .top-left {
          position: absolute;
          top: 1rem;
          left: 1rem;
          max-width: min(360px, calc(100vw - 2rem));
        }
        #spatial-hud .top-right {
          position: absolute;
          top: 1rem;
          right: 1rem;
          text-align: right;
          font-size: 0.72rem;
          color: #71717A;
        }
        #spatial-hud .bottom {
          position: absolute;
          left: 50%;
          bottom: 1rem;
          transform: translateX(-50%);
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
          justify-content: center;
          max-width: calc(100vw - 2rem);
        }
        #spatial-hud h1 {
          margin: 0;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        #spatial-hud .muted { color: #71717A; font-size: 0.7rem; margin-top: 0.35rem; }
        #spatial-hud .accent { color: #38BDF8; }
        #spatial-hud button.preset {
          pointer-events: auto;
          background: rgba(12, 12, 16, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #E4E4E7;
          font-family: inherit;
          font-size: 0.68rem;
          padding: 0.45rem 0.7rem;
          border-radius: 999px;
          cursor: pointer;
          backdrop-filter: blur(14px);
        }
        #spatial-hud button.preset:hover,
        #spatial-hud button.preset[aria-pressed="true"] {
          border-color: rgba(56, 189, 248, 0.55);
          color: #38BDF8;
        }
        #spatial-hud .tooltip {
          position: absolute;
          pointer-events: none;
          display: none;
          padding: 0.45rem 0.6rem;
          font-size: 0.68rem;
          background: rgba(12, 12, 16, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          transform: translate(-50%, -120%);
          white-space: nowrap;
        }
        #spatial-hud.hidden { display: none; }
      </style>
      <div class="panel top-left">
        <h1>Obsidian Spatial OS</h1>
        <div class="muted" data-status>SYS.ONLINE // GPU INSTANCED: —</div>
        <div class="muted" data-assets>ACTIVE ASSETS: —</div>
      </div>
      <div class="panel top-right">
        <div data-fps>FPS —</div>
        <div class="muted">keys 1–4 · drag orbit</div>
      </div>
      <div class="bottom" data-presets></div>
      <div class="tooltip" data-tooltip></div>
    `,t.appendChild(this.root),this.assetsEl=this.root.querySelector("[data-assets]"),this.fpsEl=this.root.querySelector("[data-fps]"),this.statusEl=this.root.querySelector("[data-status]"),this.tooltipEl=this.root.querySelector("[data-tooltip]")}root;assetsEl;fpsEl;statusEl;tooltipEl;visible=!0;setPresets(t){const e=this.root.querySelector("[data-presets]");e.innerHTML="";for(const s of t){s.id;const i=document.createElement("button");i.className="preset",i.type="button",i.textContent=s.label.toUpperCase(),i.dataset.id=s.id,i.setAttribute("aria-pressed",s.id==="overview"?"true":"false"),i.addEventListener("click",()=>{this.setActivePreset(s.id),this.callbacks.onPreset(s.id)}),e.appendChild(i)}}setActivePreset(t){this.root.querySelectorAll("button.preset").forEach(e=>{e.setAttribute("aria-pressed",e.getAttribute("data-id")===t?"true":"false")})}updateTelemetry(t){this.statusEl.textContent=`SYS.ONLINE // GPU INSTANCED: 1,000,000 · ${t.stats.velocity30d.toFixed(1)} c/d`}updateAssets(t,e){this.assetsEl.textContent=`ACTIVE ASSETS: ${t.toLocaleString("en-US")} / ${e.toLocaleString("en-US")}`}updateFps(t){this.fpsEl.textContent=`FPS ${t.toFixed(0)}`}showTooltip(t,e,s){this.tooltipEl.style.display="block",this.tooltipEl.style.left=`${e}px`,this.tooltipEl.style.top=`${s}px`,this.tooltipEl.textContent=t}hideTooltip(){this.tooltipEl.style.display="none"}setVisible(t){this.visible=t,this.root.classList.toggle("hidden",!t)}get isVisible(){return this.visible}dispose(){this.root.remove()}}const et=j.loopSeconds,Ze=j.defaultInstanceCount;window.__SPATIAL_PROFILE__={ready:!1,setDeterministicFrame:async()=>{}};function Xe(){const r=new URLSearchParams(window.location.search),t=r.get("mode")==="capture"?"capture":"interactive",e=r.get("count"),s=e!=null?Number(e):null,i=r.get("view");return{mode:t,count:Number.isFinite(s)?s:null,view:i}}function lt(){document.getElementById("fallback")?.classList.add("visible")}async function Qe(){const r="/UditAwasthi404/".endsWith("/")?"/UditAwasthi404/":"/UditAwasthi404//",t=await fetch(`${r}data/telemetry.json`);if(!t.ok)throw new Error(`Failed to load telemetry: ${t.status}`);return await t.json()}function qe(r){const t=document.getElementById("a11y-stats");t&&(t.innerHTML=`
    <li>Total contributions: ${r.contributions.totalContributions}</li>
    <li>Current streak: ${r.stats.currentStreak} days</li>
    <li>Peak day: ${r.stats.peakDay.count} on ${r.stats.peakDay.date}</li>
    <li>30-day velocity: ${r.stats.velocity30d.toFixed(2)} commits/day</li>
  `)}async function $e(){if(!he()){lt();return}const r=Xe(),t=r.mode==="capture",e=window.matchMedia("(prefers-reduced-motion: reduce)").matches,s=document.getElementById("app"),i=document.getElementById("hud-root");if(!s||!i)return;let o;try{o=await Qe()}catch(f){console.error(f),lt();return}qe(o);const n=new le(s);n.scene.fog=new te(328967,28,70);const c=new ee(11579584,.35),a=new se(16777215,.85);a.position.set(12,20,8),n.scene.add(c,a);const d=new L(new bt(80,80),new O({color:460554,transparent:!0,opacity:.9}));d.rotation.x=-Math.PI/2,d.position.y=-.02,n.scene.add(d);const p=new Le(n.renderer,n.scene,n.camera);p.setSize(n.canvas.clientWidth,n.canvas.clientHeight);const u=new ze(n.camera,n.canvas);u.setCaptureMode(t);const x=Ue(r.count,Math.min(Ze,k),j.mobileInstanceFloor),w=x<5e5?3.2:1,v=await dt.create({seed:j.seed,maxCount:x,shardScale:w});v.setRepoNodes(o.pinnedRepos),v.setCommitIntensity(o.stats.commitIntensity),v.setReducedMotion(e),n.scene.add(v.mesh);const S=new Ye(o.contributions);S.setCommitIntensity(o.stats.commitIntensity),S.setReducedMotion(e),n.scene.add(S.mesh);const D=new We;D.update(o.pinnedRepos,v.getRepoWorldPositions()),n.scene.add(D.group);const y=new Ie(v.instanceCount,v.instanceCount,j.mobileInstanceFloor,1e5),h=new Ke(i,{onPreset:f=>{u.setPreset(f),h.setActivePreset(f)}});h.setPresets(u.presets),h.updateTelemetry(o),h.updateAssets(v.instanceCount,k),h.setVisible(!t),r.view&&(u.setPreset(r.view),h.setActivePreset(r.view));const z=new g(2,2),M=new ie,A=new l(999,999,999),H=new L(new bt(200,200));H.rotation.x=-Math.PI/2,H.visible=!1,n.scene.add(H);const At=f=>{if(t)return;const _=n.canvas.getBoundingClientRect();z.x=(f.clientX-_.left)/_.width*2-1,z.y=-((f.clientY-_.top)/_.height)*2+1,M.setFromCamera(z,n.camera);const T=M.intersectObject(H);T[0]&&(A.copy(T[0].point),A.y=2.5,v.setMouseRay(A));const C=D.pick(M.ray.origin,M.ray.direction);C?h.showTooltip(`${C.repo.name} ★${C.repo.stargazerCount}`,f.clientX,f.clientY):h.hideTooltip()},Rt=f=>{if(t||f.button!==0)return;M.setFromCamera(z,n.camera);const _=D.pick(M.ray.origin,M.ray.direction);_?.repo.url&&window.open(_.repo.url,"_blank","noopener,noreferrer")},Lt=f=>{if(!t){if(f.key>="1"&&f.key<="4"){const T=["overview","skyline","ring","top"][Number(f.key)-1];u.setPreset(T),h.setActivePreset(T)}f.key==="Escape"&&(u.setPreset("overview"),h.setActivePreset("overview"))}};window.addEventListener("pointermove",At),window.addEventListener("pointerdown",Rt),window.addEventListener("keydown",Lt);let V=0,pt=performance.now(),Q=0,mt=!t;const q=(f,_)=>{v.setTime(f,_),S.setTime(f,_),p.setTime(f),p.setBloomEnabled(v.instanceCount>=5e5&&!e),p.render()},ft=f=>{if(!mt)return;const _=Math.min(.05,(f-pt)/1e3);pt=f,Q+=e?_*.15:_;const T=Q%et/et,C=y.sample(_*1e3,t);C.instanceCount!==v.instanceCount&&(v.setInstanceCount(C.instanceCount),h.updateAssets(C.instanceCount,k)),u.updateInteractive(_),q(Q,T),h.updateFps(1e3/Math.max(C.averageFrameMs,.001)),V=requestAnimationFrame(ft)},zt=async(f,_)=>{mt=!1,V&&cancelAnimationFrame(V);const T=f/_,C=T*et;u.setLoopProgress(T),q(C,T);const $=n.gl;$&&typeof $.finish=="function"&&$.finish(),await new Promise(kt=>requestAnimationFrame(()=>kt()))};window.__SPATIAL_PROFILE__={ready:!1,setDeterministicFrame:zt},t?(u.setLoopProgress(0),q(0,0)):V=requestAnimationFrame(ft),await new Promise(f=>requestAnimationFrame(()=>f())),n.gl.finish?.(),window.__SPATIAL_PROFILE__.ready=!0,new ResizeObserver(()=>{n.resize(s),p.setSize(n.canvas.clientWidth,n.canvas.clientHeight)}).observe(s)}$e().catch(r=>{console.error(r),lt()});
//# sourceMappingURL=index-CbrFMNp2.js.map
