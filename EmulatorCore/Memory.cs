using System;

namespace DolphinWeb.EmulatorCore
{
    /// <summary>
    /// Represents the 1T-SRAM Memory subsystem
    /// </summary>
    public class Memory
    {
        private byte[] _mainRAM;
        private byte[] _audioRAM;

        public Memory()
        {
            _mainRAM = new byte[24 * 1024 * 1024]; // 24MB Main RAM
            _audioRAM = new byte[16 * 1024 * 1024]; // 16MB Audio RAM
        }

        public uint Read32(uint address)
        {
            // Translating address and returning dummy data for prototype
            return 0x00000000; 
        }

        public void Write32(uint address, uint value)
        {
            // Prototype write
        }
    }
}
