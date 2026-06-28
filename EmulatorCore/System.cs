using System;

namespace DolphinWeb.EmulatorCore
{
    /// <summary>
    /// Represents the main GameCube system
    /// </summary>
    public class GCSystem
    {
        public CPU PowerPC { get; private set; }
        public Memory RAM { get; private set; }
        public GPU_Flipper Flipper { get; private set; }

        public bool IsRunning { get; private set; }

        public GCSystem()
        {
            RAM = new Memory();
            PowerPC = new CPU(RAM);
            Flipper = new GPU_Flipper(RAM);
        }

        public void PowerOn()
        {
            Console.WriteLine("Initializing GameCube System...");
            PowerPC.Reset();
            Flipper.Initialize();
            IsRunning = true;
            Console.WriteLine("System Booted Successfully.");
        }

        public void RunFrame()
        {
            if (!IsRunning) return;

            // Execute CPU instructions for one frame
            PowerPC.ExecuteCycles(1000000); 

            // Render Graphics
            Flipper.RenderFrame();
        }

        public void PowerOff()
        {
            IsRunning = false;
            Console.WriteLine("System Shut Down.");
        }
    }
}
