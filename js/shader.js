function RGBA(mainCode, props) {

    // shaders
    let config = prepareConfig(props);
    let canvas = config.target || document.createElement('canvas');
    let gl = this.gl = canvas.getContext("webgl");
    let program = gl.createProgram();
    [config.vertexShader, config.fragmentShader].forEach(createShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    // uniforms
    let frameCallbacks = config.frame ? [config.frame] : [];
    Object.keys(config.uniforms).forEach(handleUniform);
    handleTextures();

    // vertices
    let triangle = new Float32Array([-1, 3, -1, -1, 3, -1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, triangle, gl.STATIC_DRAW);
    let vert = gl.getAttribLocation(program, "vert");
    gl.vertexAttribPointer(vert, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vert);

    const handleSize = () => {
        const w = canvas.clientWidth | 0;
        const h = canvas.clientHeight | 0;
        if (config.size[0] === w && config.size[1] === h)
            return;
        config.size = [canvas.width = w, canvas.height = h];
        config.width = canvas.width = w;
        config.height = canvas.height = h;
        gl.viewport(0, 0, ...config.size);
        this.resolution(config.size);
    }

    if (!config.target) {
        document.body.appendChild(canvas);
        if (false === config.fullscreen)
            return
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        document.body.style.margin = '0';
        document.body.style.overflow = 'hidden';
    }

    if (false !== config.loop) {
        const drawFrame = t => {
            handleSize();
            this.time(t/1000);
            frameCallbacks.forEach(cb => cb(t));
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            window.capturer && window.capturer.capture(canvas);
            requestAnimationFrame(drawFrame);
        };
        requestAnimationFrame(drawFrame);
    } else {
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function detectUniformType(uf, cfg) {
        let name = cfg.uniforms[uf];
        let isFunc = typeof name === 'function';
        if (isFunc)
            name = (Array.isArray(name(0)) ? name(0).length : 1) + 'f';
        return {name, isFunc, isArray: '1f' !== name}
    }

    function handleUniform(uf) {
        let loc = gl.getUniformLocation(program, uf);
        let type = detectUniformType(uf, config);
        let setter = gl[`uniform${type.name}`];
        this[uf] = type.isArray ?
            v => setter.call(gl, loc, ...v) :
            v => setter.call(gl, loc, v);
        if (!type.isFunc)
            return
        let val;
        frameCallbacks.push(t => {
            let newVal = config.uniforms[uf](val, t);
            this[uf](val = newVal); // todo compare values
        });
        this[uf](val = config.uniforms[uf](0));
    }

    function svgSupport(url) {
        if(url.indexOf('svg') > -1) {
            if (url.indexOf('xmlns') === -1)
                url = url.split('<svg ').join(`<svg xmlns="http://www.w3.org/2000/svg" `)
            return "data:image/svg+xml;base64," + btoa(url);
        }
        return url
    }

    function createTexture(index, image) {
        let texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + index);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    function createFragmentShader(cfg) {
        cfg.fragmentShader = '\n' + Object.keys(cfg.uniforms).map(uf => {
            let type = detectUniformType(uf, cfg).name[0];
            return `uniform ${type - 1 ? 'vec' + type : 'float'} ${uf};`;
        }).join('\n') + '\n';
        if (cfg.textures && cfg.textures.length)
            cfg.fragmentShader += `\nuniform sampler2D tex[${cfg.textures.length}];\n`;
        cfg.fragmentShader += cfg.mainCode;
    }

    function prepareConfig(props) {
        let cfg = props || {};
        cfg.size = cfg.size || [0,0]
        cfg.mainCode = mainCode;
        cfg.uniforms = cfg.uniforms || {};
        cfg.uniforms.time = '1f';
        cfg.uniforms.resolution = '2f';
        cfg.vertexShader = cfg.vertexShader ||
            `attribute vec2 vert;\nvoid main(void) { gl_Position = vec4(vert, 0.0, 1.0);}`;
        if (cfg.mainCode.indexOf('void main()') === -1 && cfg.mainCode.indexOf('void main(void)') === -1)
            cfg.mainCode = `\nvoid main() {\n${cfg.mainCode}\n}`;
        if (!cfg.fragmentShader)
            createFragmentShader(cfg);
        if (cfg.fragmentShader.trim().indexOf('precision') !== 0)
            cfg.fragmentShader = `precision ${cfg.precision || 'highp'} float;\n` + cfg.fragmentShader;
        return cfg
    }

    function createShader(src, i) {
        let id = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
        gl.shaderSource(id, src);
        gl.compileShader(id);
        let message = gl.getShaderInfoLog(id);
        if (message || config.debug)
            src.split('\n').map((line,i) => print(line, i, message))
        if (message)
            throw message;
        gl.attachShader(program, id);
    }

    function print(str, i, message) {
        if (!config.log) {
            config.log = document.createElement('div');
            config.log.style.fontFamily = 'Courier New, monospace';
            document.body.append(config.log);
            canvas.remove();
        }
        let line = 1 + i;
        let currentLine = line === +message.split(':')[2];
        let msg = ("" + line).padStart(4, "0") + ': ' + str.split(' ').join('&nbsp;');
        if (currentLine) msg = '<br>' + message + '<br>' + msg + '<br><br>';
        config.log.innerHTML += `<div ${currentLine && 'style="background:#900;color:#fff"'}>${msg}</div>`
    }

    function handleTextures() {
        if (!config.textures)
            return

        gl.uniform1iv(
            gl.getUniformLocation(program, 'tex'),
            config.textures.map((_,i) => i));

        config.textures.forEach((source, index) => {
            if (typeof source === "string") {
                let loader = new Image();
                loader.crossOrigin = "anonymous";
                loader.src = svgSupport(source);
                loader.onload = () => createTexture(index, loader);
            } else {
                createTexture(index, source)
            }
        });
    }
}

function slider(name, value=0.5, min=0, max=1, step= 0.001) {
    if (!window.gui) document.body.innerHTML = `<div id="gui" 
        style="right:0;position: fixed;background:#0004;padding:10px;text-align: right"><div>`
    const id = Math.random().toString(36).substring(2)
    window.gui.innerHTML += `
        <label style="color:white">${name}</label>
        <input style="vertical-align: middle" type=range id=slider_${id} min=${min} max=${max} value=${value} step=${step} >
        <label id="label_${id}" style="color:white"></label><br>
    `;
    return () => {
        const v = +window['slider_' + id].value;
        window['label_' + id].innerHTML = v.toFixed(4);
        return v;
    };
}

// Ensure shader only covers the container
const canvas = document.getElementById('shader-bg');
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// RGBA shader setup
RGBA(`

    vec2 hash2( vec2 p )
    {   
    
      vec2 correct = vec2(
        sin(floor(p.x * 10.)) * 0.01,
        sin(floor(p.y * 10.)) * 0.01
      );
      
      vec2 random = fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);
      
        return mix(correct, random, length(p - vec2(0.)) * 0.2);
    }
    
    vec3 voronoi( in vec2 x )
    {
        vec2 ip = floor(x);
        vec2 fp = fract(x);
    
        //----------------------------------
        // first pass: regular voronoi
        //----------------------------------
        vec2 mg, mr;
    
        float md = 8.0;
        for( int j=-1; j<=1; j++ )
        for( int i=-1; i<=1; i++ )
        {
            vec2 g = vec2(float(i),float(j));
            vec2 o = hash2( ip + g );
            #ifdef ANIMATE
            o = 0.5 + 0.5*sin( iTime + 6.2831*o );
            #endif  
            vec2 r = g + o - fp;
            float d = dot(r,r);
    
            if( d<md )
            {
                md = d;
                mr = r;
                mg = g;
            }
        }
    
        //----------------------------------
        // second pass: distance to borders
        //----------------------------------
        md = 8.0;
        for( int j=-2; j<=2; j++ )
        for( int i=-2; i<=2; i++ )
        {
            vec2 g = mg + vec2(float(i),float(j));
            vec2 o = hash2( ip + g );
            vec2 r = g + o - fp;
    
            if( dot(mr-r,mr-r)>0.00001 )
            md = min( md, dot( 0.5*(mr+r), normalize(r-mr) ) );
        }
    
        return vec3( md, mr );
    }
    
    vec3 addLayer(vec2 uv, float multiplier, float id) {
      vec3 v = voronoi( multiplier * uv );
      v.y = id;
      
      return v;
    }
    
   void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy*2.-1.;
  uv.y *= resolution.y/resolution.x;

  float d = 1.;

  vec2 muv = uv;

  float f = (2.0 - length(uv - vec2(0.))) * 0.25;

  muv.y *= f;
  muv.x *= f;

  muv *= 0.5 + sin(time * 0.1);

  vec3 l2 = addLayer(muv, 4.0, 2.0);
  vec3 l1 = addLayer(muv, 8.0, 1.0);
  vec3 l0 = addLayer(muv, 16.0, 0.0);

  vec3 c = l2;

  if (c.x > l1.x) {
    c = l1;
  }

  if (c.x > l0.x) {
    c = l0;
  }

  d = c.x;

  float lw = 0.1 * f;

  d = smoothstep(lw, lw + 0.01, d);

//   yaha se colour change hoga shader ka bg ka 
  // 🌊 Blue gradient theme
vec3 c0 = vec3(0.05, 0.10, 0.20);  // Deep navy
vec3 c1 = vec3(0.00, 0.35, 0.70);  // Medium blue
vec3 c2 = vec3(0.00, 0.65, 0.85);  // Cyan
vec3 c3 = vec3(0.60, 0.85, 1.00);  // Light blue


  vec3 bgColor = c0;
  vec3 fgColor = c1;

  if (c.y == 1.0) {
    fgColor = c2;
  }

  if (c.y == 2.0) {
    fgColor = c3;
  }

  vec3 color = mix(fgColor, bgColor, 1. - pow(c.x, 0.3));

  gl_FragColor = vec4(color, 1.0);
}

    `, { target: canvas, fullscreen: true });