import { ConnectionState } from "net/ConnectionState"
import { Frontend_impl } from "./Frontend_impl"
import { Backend_stub } from "./makehuman_stub"
import { FileSystem_stub } from "./fs_stub"
import { ORB } from "corba.js"
import { di } from "lib/di"
import { Signal } from "toad.js/reactive/Signal"
import { TextModel } from "toad.js/appkit/TextModel"
import { NumberModel } from "toad.js/appkit/NumberModel"

/**
 * handles connecting the frontend to the backend
 */
export class Connector {
    signal = new Signal();
    hostname = new TextModel("localhost")
    port = new NumberModel(9001, {min: 1, max: 0xffff})

    private _state = ConnectionState.NOT_CONNECTED
    private frontend: Frontend_impl

    constructor(frontend: Frontend_impl) {
        this.frontend = frontend
        di.single(Connector, () => this)
    }

    /**
     * initiates a connection to the backend
     */
    async connectToBackend() {
        if (this.state != ConnectionState.NOT_CONNECTED) {
            return
        }
        try {
            this.state = ConnectionState.CONNECTING
            const backendObject = this.frontend._orb.stringToObject(`corbaname::${this.hostname.value}:${this.port.value}#Backend`)
            const filesystemObject = this.frontend._orb.stringToObject(`corbaname::${this.hostname.value}:${this.port.value}#FileSystem`)

            const backend = Backend_stub.narrow(await backendObject)
            this.frontend.backend = backend
            this.frontend.filesystem = FileSystem_stub.narrow(await filesystemObject)
            this.frontend.recorder.value = await backend.recorder()

            // FIXME: only switch to NOT_CONNECT when the exeption indicates a connection loss
            ORB.installSystemExceptionHandler(backend, () => {
                this.frontend.backend = undefined
                this.frontend.filesystem = undefined
                this.frontend.recorder.value = undefined
                this.state = ConnectionState.NOT_CONNECTED
            })
            await backend.setFrontend(this.frontend)
            this.state = ConnectionState.CONNECTED
        } catch (e) {
            console.error(e)
            this.state = ConnectionState.NOT_CONNECTED
        }
    }

    get state() {
        return this._state
    }
    set state(state: ConnectionState) {
        if (this._state === state) {
            return
        }
        this._state = state
        this.signal.emit()
    }
}
