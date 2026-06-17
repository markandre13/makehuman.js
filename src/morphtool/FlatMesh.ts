import { vec2, mat4, vec4 } from 'gl-matrix'
import { IndexBuffer } from 'gl/buffers/IndexBuffer'
import { VertexBuffer } from 'gl/buffers/VertexBuffer'
import { ShaderMono } from 'gl/shaders/ShaderMono'
import { ShaderShadedMono } from 'gl/shaders/ShaderShadedMono'
import { ShaderShadedTextured } from 'gl/shaders/ShaderShadedTextured'

export abstract class FlatMesh {
    vertexOrig!: Float32Array
    // protected vertexFlat!: Float32Array
    // protected facesFlat!: number[]
    // protected renderMesh!: RenderMesh

    abstract bind(shader: ShaderMono | ShaderShadedMono | ShaderShadedTextured): void
    abstract update(): void
    abstract draw(gl: WebGL2RenderingContext): void
    abstract findVertex(pos: vec2, canvas: HTMLCanvasElement, modelViewMatrix: mat4): number | undefined 
    abstract getVec4(vertexIdx: number): vec4
    abstract get indices(): IndexBuffer
    abstract get vertices(): VertexBuffer
}
